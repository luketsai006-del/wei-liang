// ZoomPan - small reusable zoom & pan module with momentum, pinch, dblclick, wheel
(function(window){
    function clamp(v,a,b){return Math.max(a, Math.min(b, v));}

    class ZoomPan {
        constructor(img, opts={}){
            this.img = img;
            this.opts = Object.assign({min:1, max:4, lerp:0.22, friction:0.87, resistance:0.18, resistance2:0.12, velocityMultiplier:12, maxOvershoot:150}, opts);
            this.state = {
                targetScale:1, targetX:0, targetY:0, dragging:false,
                startX:0,startY:0,lastX:0,lastY:0,prevMoveX:0,prevMoveY:0,lastMoveTime:0,
                vx:0,vy:0,pinchDist:0,pinchStart:1,pinchCenter:null,animId:null,springBack:false
            };
            this.visual = {s:1,x:0,y:0};
            this._bindMethods();
            this.init();
        }

        _bindMethods(){
            this._onDbl = this._onDbl.bind(this);
            this._onPointerDown = this._onPointerDown.bind(this);
            this._onPointerMove = this._onPointerMove.bind(this);
            this._onPointerUp = this._onPointerUp.bind(this);
            this._onTouchStart = this._onTouchStart.bind(this);
            this._onTouchMove = this._onTouchMove.bind(this);
            this._onTouchEnd = this._onTouchEnd.bind(this);
            this._onWheel = this._onWheel.bind(this);
            this._loop = this._loop.bind(this);
        }

        init(){
            const img = this.img;
            img.style.willChange = 'transform';
            img.style.transformOrigin = '';
            img.style.touchAction = 'none';
            img.addEventListener('dblclick', this._onDbl);
            img.addEventListener('pointerdown', this._onPointerDown);
            window.addEventListener('pointermove', this._onPointerMove);
            window.addEventListener('pointerup', this._onPointerUp);
            img.addEventListener('touchstart', this._onTouchStart, {passive:true});
            img.addEventListener('touchmove', this._onTouchMove, {passive:true});
            img.addEventListener('touchend', this._onTouchEnd);
            img.addEventListener('wheel', this._onWheel, {passive:false});
            this._startLoop();
        }

        _onDbl(e){
            const rect = this.img.getBoundingClientRect();
            const cx = e.clientX, cy = e.clientY;
            const originX = ((cx - rect.left) / rect.width) * 100;
            const originY = ((cy - rect.top) / rect.height) * 100;
            this.img.style.transformOrigin = `${originX}% ${originY}%`;
            if (this.state.targetScale <= 1.01) this.state.targetScale = 2;
            else { this.state.targetScale = 1; this.img.style.transformOrigin = ''; }
            this.state.lastX = this.state.targetX = 0; this.state.lastY = this.state.targetY = 0;
            this._startLoop();
        }

        _onPointerDown(e){
            this.img.setPointerCapture?.(e.pointerId);
            this.state.dragging = true;
            this.state.springBack = false;
            this.state.lastX = this.state.targetX;
            this.state.lastY = this.state.targetY;
            this.state.startX = e.clientX; this.state.startY = e.clientY;
            this.state.prevMoveX = e.clientX; this.state.prevMoveY = e.clientY; this.state.lastMoveTime = performance.now();
            this.state.vx = 0; this.state.vy = 0; this._stopLoop();
        }

        _onPointerMove(e){
            if (!this.state.dragging || this.state.targetScale <= 1) return;
            const dx = e.clientX - this.state.startX; const dy = e.clientY - this.state.startY;
            this.state.targetX = this.state.lastX + dx; this.state.targetY = this.state.lastY + dy;
            const now = performance.now(); const dt = Math.max(1, now - this.state.lastMoveTime);
            this.state.vx = (e.clientX - this.state.prevMoveX)/dt * this.opts.velocityMultiplier;
            this.state.vy = (e.clientY - this.state.prevMoveY)/dt * this.opts.velocityMultiplier;
            this.state.prevMoveX = e.clientX; this.state.prevMoveY = e.clientY; this.state.lastMoveTime = now;
            this._startLoop();
        }

        _onPointerUp(){
            this.state.dragging = false; this.state.lastX = this.state.targetX; this.state.lastY = this.state.targetY;
            this.state.springBack = this.state.targetScale > 1.01 && (
                Math.abs(this.state.targetX) > 0.5 ||
                Math.abs(this.state.targetY) > 0.5 ||
                Math.abs(this.state.vx) > 0.2 ||
                Math.abs(this.state.vy) > 0.2
            );
            this._startLoop();
        }

        _onTouchStart(e){
            if (e.touches && e.touches.length === 2){
                const a=e.touches[0], b=e.touches[1];
                this.state.pinchDist = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
                this.state.pinchStart = this.state.targetScale;
                this.state.pinchCenter = {x:(a.clientX+b.clientX)/2, y:(a.clientY+b.clientY)/2};
                this.state.springBack = false;
                this._stopLoop();
            }
        }

        _onTouchMove(e){
            if (e.touches && e.touches.length === 2){
                const a=e.touches[0], b=e.touches[1];
                const dist = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
                if (this.state.pinchDist > 0){
                    const ratio = dist / this.state.pinchDist;
                    const newScale = clamp(this.state.pinchStart * ratio, this.opts.min, this.opts.max);
                    const cx = this.state.pinchCenter.x, cy = this.state.pinchCenter.y;
                    const localX = (cx - this.state.targetX) / this.state.targetScale;
                    const localY = (cy - this.state.targetY) / this.state.targetScale;
                    this.state.targetScale = newScale;
                    this.state.targetX = cx - localX * this.state.targetScale;
                    this.state.targetY = cy - localY * this.state.targetScale;
                    this.state.springBack = this.state.targetScale > 1.01;
                    this._startLoop();
                }
            }
        }

        _onTouchEnd(){
            this.state.pinchDist = 0; this.state.pinchStart = this.state.targetScale;
            if (this.state.targetScale <= 1.01){ this.state.targetScale = 1; this.state.targetX = 0; this.state.targetY = 0; this.state.lastX = 0; this.state.lastY = 0; this.state.springBack = false; }
            else { this.state.springBack = true; }
            this._startLoop();
        }

        _onWheel(e){
            if (e && typeof e.preventDefault === 'function') e.preventDefault();
            const delta = -e.deltaY || e.wheelDelta || -e.detail;
            const zoomFactor = delta > 0 ? 1.06 : 0.94;
            const rect = this.img.getBoundingClientRect();
            const cx = e.clientX || (rect.left + rect.width/2);
            const cy = e.clientY || (rect.top + rect.height/2);
            const localX = (cx - this.state.targetX) / this.state.targetScale;
            const localY = (cy - this.state.targetY) / this.state.targetScale;
            this.state.targetScale = clamp(this.state.targetScale * zoomFactor, this.opts.min, this.opts.max);
            this.state.targetX = cx - localX * this.state.targetScale;
            this.state.targetY = cy - localY * this.state.targetScale;
            this.state.springBack = this.state.targetScale > 1.01;
            this._startLoop();
        }

        _startLoop(){ if (this.state.animId) return; this.state.animId = requestAnimationFrame(this._loop); }
        _stopLoop(){ if (this.state.animId){ cancelAnimationFrame(this.state.animId); this.state.animId = null; } }

        _loop(ts){
            this.state.animId = null;
            let lastTs = performance.now();
            const step = (now)=>{
                const dt = Math.min(32, now - lastTs) / 16.666; lastTs = now;
                const lerp = (a,b,t)=>a+(b-a)*t;

                if (!this.state.dragging){
                    const friction = this.state.springBack ? 0.86 : this.opts.friction;
                    this.state.vx *= Math.pow(friction, dt);
                    this.state.vy *= Math.pow(friction, dt);

                    if (this.state.springBack){
                        const spring = 0.08 + Math.min(0.08, dt * 0.01);
                        this.state.targetX += (0 - this.state.targetX) * spring;
                        this.state.targetY += (0 - this.state.targetY) * spring;
                        this.state.vx *= 0.72;
                        this.state.vy *= 0.72;

                        if (Math.abs(this.state.targetX) < 0.2 && Math.abs(this.state.targetY) < 0.2 && Math.abs(this.state.vx) < 0.12 && Math.abs(this.state.vy) < 0.12){
                            this.state.targetX = 0;
                            this.state.targetY = 0;
                            this.state.lastX = 0;
                            this.state.lastY = 0;
                            this.state.vx = 0;
                            this.state.vy = 0;
                            this.state.springBack = false;
                        }
                    } else if (Math.abs(this.state.vx) > 0.01 || Math.abs(this.state.vy) > 0.01){
                        this.state.targetX += this.state.vx * dt * this.opts.velocityMultiplier;
                        this.state.targetY += this.state.vy * dt * this.opts.velocityMultiplier;
                    } else {
                        this.state.vx = 0; this.state.vy = 0;
                    }
                }

                if (this.state.targetScale <= 1.01){
                    this.state.targetScale = 1;
                    this.state.targetX = 0;
                    this.state.targetY = 0;
                    this.state.lastX = 0;
                    this.state.lastY = 0;
                    this.state.vx = 0;
                    this.state.vy = 0;
                    this.state.springBack = false;
                }

                this.visual.s = lerp(this.visual.s, this.state.targetScale, this.opts.lerp);
                this.visual.x = lerp(this.visual.x, this.state.targetX, this.opts.lerp);
                this.visual.y = lerp(this.visual.y, this.state.targetY, this.opts.lerp);
                this.img.style.transform = `translate3d(${this.visual.x}px, ${this.visual.y}px,0) scale(${this.visual.s})`;
                this.state.animId = requestAnimationFrame(step);
            };
            this.state.animId = requestAnimationFrame(step);
        }

        zoomIn(){ this.state.targetScale = clamp(this.state.targetScale + 0.25, this.opts.min, this.opts.max); this.state.targetX=0; this.state.targetY=0; this._startLoop(); }
        zoomOut(){ this.state.targetScale = clamp(this.state.targetScale - 0.25, this.opts.min, this.opts.max); if (this.state.targetScale<=1.01){ this.state.targetScale=1; this.state.targetX=0; this.state.targetY=0;} this._startLoop(); }
        reset(){ this.state.targetScale = 1; this.state.targetX=0; this.state.targetY=0; this.img.style.transformOrigin = ''; this._startLoop(); }

        destroy(){
            this.img.removeEventListener('dblclick', this._onDbl);
            this.img.removeEventListener('pointerdown', this._onPointerDown);
            window.removeEventListener('pointermove', this._onPointerMove);
            window.removeEventListener('pointerup', this._onPointerUp);
            this.img.removeEventListener('touchstart', this._onTouchStart);
            this.img.removeEventListener('touchmove', this._onTouchMove);
            this.img.removeEventListener('touchend', this._onTouchEnd);
            this.img.removeEventListener('wheel', this._onWheel);
            this._stopLoop();
        }
    }

    window.ZoomPan = ZoomPan;
})(window);
