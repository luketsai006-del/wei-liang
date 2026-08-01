// ==========================================================================
// 維良企業股份有限公司 (ZEN LOON) - 官方網站核心 JavaScript 邏輯控制檔
// 產品數據已完整對接 Fastener World 維良 12 款主打商品型錄圖片與規格
// ==========================================================================

// ==================== 1. 設定與金鑰配置 ====================
const EMAILJS_CONFIG = {
    PUBLIC_KEY: "lFYIC4BkAnYxsKJZY",  // ⚠️ 請替換為您的 EmailJS 公鑰
    SERVICE_ID: "service_5bdfu8p",  // ⚠️ 請替換為您的 Service ID
    TEMPLATE_ID: "template_yqqgu5r" // ⚠️ 請替換為您的 Template ID
};

if (typeof emailjs !== 'undefined') {
    emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
}

// 變數初始化
let PRODUCTS = []; // 將由 JSON 檔案非同步載入
let currentCat = 'all';
let currentPage = 1;
const PAGE_SIZE = 6; // 調整為 4 款，12 款商品剛好完美分配為 3 頁

// ==================== 3. 網頁初始化與監聽 ====================
document.addEventListener("DOMContentLoaded", () => {
    // ⚡ 終極防快取方案：讀取 products.json 時動態附加當前毫秒時間戳，強迫 GitHub Pages 即時更新
    fetch(`products.json?_=${Date.now()}`)
        .then(response => {
            if (!response.ok) throw new Error("JSON 載入失敗");
            return response.json();
        })
        .then(data => {
            PRODUCTS = data; // 成功將外部獨立 JSON 賦值給變數
            renderCats();    // 開始渲染分類
            loadProds();     // 開始載入產品
        })
        .catch(err => {
            console.error("產品庫載入錯誤:", err);
            document.getElementById('productGrid').innerHTML = `<div class="col-span-full text-center py-12 text-red-500">系統維護中，無法加載型錄。</div>`;
        });

    document.getElementById('logoBtn').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.getElementById('menuToggleBtn').addEventListener('click', toggleMenu);
    document.querySelectorAll('.mobile-nav-link').forEach(link => link.addEventListener('click', toggleMenu));
    document.getElementById('closeModalBtn').addEventListener('click', closeModal);

    document.getElementById('message').addEventListener('input', function () {
        document.getElementById('charCount').innerText = this.value.length;
    });
    document.getElementById('contactForm').addEventListener('submit', sendMail);
});

// ==================== 4. 分類按鈕與產品網格渲染 ====================
function renderCats() {
    const cats = [
        { id: 'all', name: '全部產品' },
        { id: 'lubrication', name: '集中注油機與配管' },
        { id: 'pumps', name: '給油泵浦與馬達組' },
        { id: 'filters', name: '過濾器與油面計' }
    ];

    document.getElementById('categoryContainer').innerHTML = cats.map(c => `
        <button data-cat="${c.id}" class="cat-filter-btn px-4 py-2 rounded-lg text-xs font-semibold transition ${currentCat === c.id ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-200'
        }">${c.name}</button>
    `).join('');

    document.querySelectorAll('.cat-filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            currentCat = e.target.getAttribute('data-cat');
            currentPage = 1; // 切換分類時，重設回第一頁
            renderCats();
            loadProds();
        });
    });
}

function loadProds() {
    const grid = document.getElementById('productGrid');

    // 1. 渲染骨架屏動畫 (Skeleton Screen)，提升大廠網站的高級視覺體驗
    grid.innerHTML = Array(4).fill(
        `<div class="bg-white rounded-xl p-5 space-y-3 shadow-sm animate-pulse border">
            <div class="bg-slate-200 h-40 rounded-lg"></div>
            <div class="h-4 bg-slate-200 rounded w-1/3"></div>
            <div class="h-5 bg-slate-200 rounded w-2/3"></div>
        </div>`
    ).join('');

    // 2. 模擬 400ms 異步資料流加載時間
    setTimeout(() => {
        const filtered = PRODUCTS.filter(p => currentCat === 'all' || p.category === currentCat);
        const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

        if (!pageItems.length) {
            grid.innerHTML = `<div class="col-span-full text-center py-12 text-slate-400 text-sm">暫無相關產品，歡迎點擊下方發送詢價單諮詢。</div>`;
            document.getElementById('paginationContainer').innerHTML = '';
            return;
        }

        // 3. 渲染維良官方 12 款主打產品實體圖片卡片
        grid.innerHTML = pageItems.map(p => `
            <div data-id="${p.id}" class="prod-card bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md hover:border-blue-500/30 transition flex flex-col justify-between cursor-pointer group">
                <div>
                    <div class="h-40 bg-white overflow-hidden flex items-center justify-center border-b">
                        <img src="${p.imgSrc}" alt="${p.title}" class="w-full h-full object-contain p-4 group-hover:scale-105 transition duration-300">
                    </div>
                    <div class="p-5 space-y-2">
                        <span class="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                            ${p.category === 'lubrication' ? '注油與配管' : p.category === 'pumps' ? '泵浦馬達組' : '過濾與周邊'}
                        </span>
                        <h3 class="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">${p.title}</h3>
                        <p class="text-slate-500 text-xs line-clamp-2 leading-relaxed">${p.desc}</p>
                    </div>
                </div>
                <div class="px-5 pb-4 pt-2 flex items-center justify-between border-t border-slate-50 text-xs font-semibold">
                    <span class="text-red-600 font-bold" style="color:#b91c1c;">${p.price}</span>
                    <span class="text-slate-500 group-hover:text-blue-600 group-hover:translate-x-1 transition-all">產品詳情 &rarr;</span>
                </div>
            </div>
        `).join('');

        // 4. 為每個新生成的產品卡片綁定 Modal 彈窗事件
        document.querySelectorAll('.prod-card').forEach(card => {
            card.addEventListener('click', () => openModal(card.getAttribute('data-id')));
        });

        // 5. 觸發分頁按鈕計算與渲染
        renderPageBtns(Math.ceil(filtered.length / PAGE_SIZE));
    }, 400);
}

function renderPageBtns(total) {
    const container = document.getElementById('paginationContainer');
    if (total <= 1) {
        container.innerHTML = '';
        return;
    }

    let html = '';
    for (let i = 1; i <= total; i++) {
        html += `<button data-page="${i}" class="page-btn w-8 h-8 rounded-lg text-xs font-bold transition ${currentPage === i ? 'bg-blue-600 text-white shadow' : 'bg-white text-slate-600 hover:bg-slate-200'
            }">${i}</button>`;
    }
    container.innerHTML = html;

    // 6. 綁定分頁按鈕點擊後平滑滾動置頂事件
    document.querySelectorAll('.page-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            currentPage = parseInt(e.target.getAttribute('data-page'));
            loadProds();
            // 點擊換頁後，畫面自動平滑捲動回到產品區塊頂端
            document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
        });
    });
}


function loadProds() {
    const grid = document.getElementById('productGrid');
    grid.innerHTML = Array(3).fill(`<div class="bg-white rounded-xl p-5 space-y-3 shadow-sm animate-pulse border"><div class="bg-slate-200 h-40 rounded-lg"></div><div class="h-4 bg-slate-200 rounded w-1/3"></div><div class="h-5 bg-slate-200 rounded w-2/3"></div></div>`).join('');

    setTimeout(() => {
        const filtered = PRODUCTS.filter(p => currentCat === 'all' || p.category === currentCat);
        const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

        if (!pageItems.length) {
            grid.innerHTML = `<div class="col-span-full text-center py-12 text-slate-400 text-sm">暫無相關產品，歡迎來電或發送表單訂製開發。</div>`;
            document.getElementById('paginationContainer').innerHTML = '';
            return;
        }

        grid.innerHTML = pageItems.map(p => `
            <div data-id="${p.id}" class="prod-card bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md hover:border-blue-500/30 transition flex flex-col justify-between cursor-pointer group">
                <div>
                    <div class="h-40 bg-white overflow-hidden flex items-center justify-center border-b">
                        <img src="${p.imgSrc}" alt="${p.title}" class="w-full h-full object-contain p-4 group-hover:scale-105 transition duration-300">
                    </div>
                    <div class="p-5 space-y-2">
                        <span class="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                            ${p.category === 'lubrication' ? '注油機裝置' : p.category === 'pumps' ? '泵浦馬達組' : '工業過濾器'}
                        </span>
                        <h3 class="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">${p.title}</h3>
                        <p class="text-slate-500 text-xs line-clamp-2 leading-relaxed">${p.desc}</p>
                    </div>
                </div>
                <div class="px-5 pb-4 pt-2 flex items-center justify-between border-t border-slate-50 text-xs font-semibold">
                    <span class="text-red-600 font-bold">${p.price}</span>
                    <span class="text-slate-500 group-hover:text-blue-600 group-hover:translate-x-1 transition-all">產品詳情 &rarr;</span>
                </div>
            </div>
        `).join('');

        document.querySelectorAll('.prod-card').forEach(card => {
            card.addEventListener('click', () => openModal(card.getAttribute('data-id')));
        });
        renderPageBtns(Math.ceil(filtered.length / PAGE_SIZE));
    }, 400);
}

function renderPageBtns(total) {
    const container = document.getElementById('paginationContainer');
    if (total <= 1) { container.innerHTML = ''; return; }

    let html = '';
    for (let i = 1; i <= total; i++) {
        html += `<button data-page="${i}" class="page-btn w-8 h-8 rounded-lg text-xs font-bold transition ${currentPage === i ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-200'}">${i}</button>`;
    }
    container.innerHTML = html;

    document.querySelectorAll('.page-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            currentPage = parseInt(e.target.getAttribute('data-page'));
            loadProds();
            document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
        });
    });
}

// ==================== 5. 詳情視窗控制 (大廠畫廊圖切換) ====================
function openModal(id) {
    const prod = PRODUCTS.find(p => p.id === id);
    if (!prod) return;

    // 1. 初始化大圖區域（嵌入 img 標籤與 object-contain 防止官方圖檔變形）
    document.getElementById('mainModalImage').innerHTML = `
        <img id="modalBigImg" src="${prod.imgSrc}" alt="${prod.title}" class="w-full h-full object-contain p-4" style="max-height: 100%; max-width: 100%;">
    `;

    // 2. 渲染下方多功能縮圖畫廊
    const galleryContainer = document.getElementById('thumbGallery');
    galleryContainer.innerHTML = prod.thumbs.map((thumbUrl, i) => `
        <button class="t-btn bg-white border rounded-lg overflow-hidden h-14 flex items-center justify-center hover:bg-slate-50 transition ${i === 0 ? 'active-thumb' : ''}" style="padding: 2px; cursor: pointer;">
            <img src="${thumbUrl}" class="w-full h-full object-cover" alt="產品縮圖">
        </button>
    `).join('');

    // 3. 綁定縮圖點擊即時更換大圖邏輯
    const thumbButtons = galleryContainer.querySelectorAll('.t-btn');
    thumbButtons.forEach(btn => {
        btn.addEventListener('click', function () {
            const clickedImgSrc = this.querySelector('img').getAttribute('src');
            document.getElementById('modalBigImg').setAttribute('src', clickedImgSrc);

            // 切換 active 邊框激活外觀
            thumbButtons.forEach(b => b.classList.remove('active-thumb'));
            this.classList.add('active-thumb');
        });
    });

    // 4. 動態注入右側精密技術規格數據
    document.getElementById('modalDetails').innerHTML = `
        <div style="margin-bottom: 1rem;">
            <h3 class="text-xl font-bold text-slate-900">${prod.title}</h3>
            <div class="text-sm font-bold mt-1" style="color: #1e3a8a;">貿易模式：${prod.price}</div>
        </div>
        <p class="text-slate-600 text-xs leading-relaxed" style="margin-bottom: 1rem; font-size: 0.85rem; color: #475569;">${prod.desc}</p>
        <div class="space-y-1.5" style="margin-bottom: 1.5rem;">
            <h4 class="text-xs font-bold text-slate-900 uppercase" style="font-size: 0.8rem; margin-bottom: 0.5rem; color: #0f172a;">產品精密技術規格</h4>
            <ul class="grid grid-cols-1 gap-1 text-xs text-slate-600" style="list-style: none; padding: 0; display: flex; flex-direction: column; gap: 0.4rem;">
                ${prod.specs.map(s => `<li style="font-size: 0.85rem; color: #334155;"><span style="color: #2563eb; font-weight: bold; margin-right: 0.25rem;">✓</span> ${s}</li>`).join('')}
            </ul>
        </div>
        <div class="pt-2">
            <a href="#contact" id="modalConsultBtn" class="block text-center bg-blue-600 text-white font-bold py-2 rounded-lg text-xs hover:bg-blue-700 transition" style="display: block; text-align: center; background-color: #1e3a8a; color: white; font-weight: bold; padding: 0.75rem; border-radius: 0.5rem; text-decoration: none; font-size: 0.875rem;">
                發送此機械設備詢價單
            </a>
        </div>
    `;

    // 5. 綁定按鈕點擊後自動關閉視窗並平滑跳轉至聯絡表單
    document.getElementById('modalConsultBtn').addEventListener('click', () => {
        closeModal();
        setTimeout(() => {
            const contactSection = document.getElementById('contact');
            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth' });
            }
        }, 150); // 留出 150ms 讓彈窗有關閉過渡動畫的時間
    });

    // 展開 Modal 並鎖定網頁背景捲軸
    document.getElementById('productModal').classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
}

function closeModal() {
    document.getElementById('productModal').classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
}

function toggleMenu() {
    document.getElementById('mobileMenu').classList.toggle('hidden');
}

// ==================== 6. EmailJS 郵件發送 ====================
function sendMail(e) {
    e.preventDefault();

    grecaptcha.enterprise.ready(async () => {
        const token = await grecaptcha.enterprise.execute('6LdR3G8tAAAAAKB7zBaSPdhj4zs4kDfb275O6NY9', { action: 'LOGIN' });
    });

    const btn = document.getElementById('submitBtn');

    // 1. 開啟防刷安全鎖，將按鈕禁用並變更文字，防止使用者重複點擊耗盡您的發信額度
    btn.disabled = true;
    btn.innerText = "詢價單發送中...";

    // 2. 封裝表單核心變數，使用正確半形語法與反引號字串轉譯
    const params = {
        from_name: document.getElementById('from_name').value,
        reply_to: document.getElementById('reply_to').value,
        subject: `【維良官網詢價】${document.getElementById('subject').value}`,
        message: document.getElementById('message').value
    };

    // 3. 呼叫 EmailJS SDK 執行發信
    emailjs.send(EMAILJS_CONFIG.SERVICE_ID, EMAILJS_CONFIG.TEMPLATE_ID, params)
        .then(() => {
            // 發送成功：彈出提示、重設表單、歸零字數統計器
            alert("✨ 詢價單已成功送達維良企業！我們將儘速與您聯繫回信。");
            document.getElementById('contactForm').reset();
            document.getElementById('charCount').innerText = 0;
        })
        .catch((err) => {
            // 發送失敗：跳出警示並記錄錯誤原因
            alert("❌ 發送失敗，請確認代碼開頭的金鑰配置與 EmailJS 後台設定是否吻合。");
            console.error("EmailJS 錯誤詳情:", err);
        })
        .finally(() => {
            // 4. 解除按鈕鎖定，回復原始文字狀態
            btn.disabled = false;
            btn.innerText = "送出諮詢與詢價單";
        });
}
