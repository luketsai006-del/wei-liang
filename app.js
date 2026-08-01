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

// ==================== 2. 維良企業 12 款真實型錄產品資料庫 ====================
const PRODUCTS = [
    { 
        id: "p1", category: "lubrication", title: "間歇自動注油機 (標準型)", 
        imgSrc: "images/p41838.png", 
        thumbs: ["images/p41838.png","images/p28757.png"], 
        desc: "維良精密電動給油組體。內建高精度定時器，能定量、定時分配潤滑油至機床各滑道與軸承，是自動化加工設備不可或缺的潤滑核心。", 
        price: "出口商專案報價", specs: ["通過歐盟 CE 安全認證", "內建低油位自動感應告警", "多段式時間與吐出量微調", "透明強化一體成型耐震油箱"] 
    },
    { 
        id: "p2", category: "pumps", title: "單向運轉給油泵浦", 
        imgSrc: "images/p28758.png", 
        thumbs: ["images/p28758.png"], 
        desc: "工業級高性能高壓給油泵。不論驅動軸正轉或反轉，其吸油與出油方向皆能維持單向穩定不變，專為連續長時間運轉之重型機械油路設計。", 
        price: "批發採購諮詢", specs: ["工業級精密淬火正位齒輪", "正反轉皆維持單向不變出油", "超高長效雙重防漏型軸承", "完美適應高黏度循環用油"] 
    },
    { 
        id: "p3", category: "pumps", title: "擺動給油泵浦", 
        imgSrc: "images/p28757.png", 
        thumbs: ["images/p28757.png"], 
        desc: "機械傳動軸專用高壓機械泵。利用往復擺動機構進行強制給油，適合安裝於運轉速度變化大、間歇性傳動的重型工具機導軌中。", 
        price: "歡迎來電洽詢", specs: ["強制擺動柱塞高壓擠油", "全金屬高硬度耐磨核心", "免電力綠色節能結構", "緊湊型空間直接嵌入安裝"] 
    },
    { 
        id: "p4", category: "pumps", title: "重油擺動給油泵浦", 
        imgSrc: "images/p28765.png", 
        thumbs: ["images/p28765.png"], 
        desc: "專為極高黏度重潤滑油、齒輪油設計的擺動給油泵。加大的閥門與柱塞油道設計，確保重稠油質在低溫下依然能順暢不阻塞地推進。", 
        price: "歡迎來電洽詢", specs: ["專用加大高黏度油流道", "抗剪切精密機械推進活塞", "極耐惡劣油質長效壽命", "完美適應極重工業機械環境"] 
    },
    { 
        id: "p5", category: "filters", title: "自動油過濾器", 
        imgSrc: "images/p28759.png", 
        thumbs: ["images/p28759.png"], 
        desc: "機械循環油路的清道夫。高密度多層次不鏽鋼金屬網能 100% 攔截油路中的細微金屬碎屑、鐵粉與工業雜質，延長機台內部幫浦壽命。", 
        price: "現貨庫存供應", specs: ["高強度可拆洗式不鏽鋼網", "內置磁性金屬微粒吸附芯", "高耐壓不變形密封外殼", "透明視窗便於檢視髒污度"] 
    },
    { 
        id: "p6", category: "pumps", title: "沉水冷卻泵浦", 
        imgSrc: "images/p28766.png", 
        thumbs: ["images/p28766.png"], 
        desc: "工具機切削液與冷卻液專用沉水泵。具備高流量、大揚程的冷卻循環能力，能迅速帶走切削加工時產生的極高溫，維持加工精密工件不變形。", 
        price: "依規格量大優惠", specs: ["完全沉水式高效散熱電機", "抗切削液腐蝕輕量化葉輪", "內建大流量防堵塞吸入網", "完美適應各類型車床铣床"] 
    },
    { 
        id: "p7", category: "lubrication", title: "間歇自動注油機 (進階款)", 
        imgSrc: "images/p28755.png", 
        thumbs: ["images/p28755.png"], 
        desc: "專為複雜大型管路系統設計的進階電動給油裝置。輸出壓力更強、吐出量更精準，並支援 PLC 集中訊號連線控制，達成工業 4.0 自動化監控。", 
        price: "出口商專案報價", specs: ["支援遠端 PLC 訊號連線控制", "高壓大容量耐爆抗震箱體", "異常油壓過載自動洩壓保護", "數字化智能即時面板顯示"] 
    },
    { 
        id: "p8", category: "lubrication", title: "手動給油裝置與配管材料", 
        imgSrc: "images/p28754.png", 
        thumbs: ["images/p28754.png"], 
        desc: "完整配套配管方案。包含精密切削之各式分配器、接頭、銅管、高壓尼龍管等配管耗材，緊密咬合不漏油，適用於各類型油路佈局拓撲。", 
        price: "依規格量大優惠", specs: ["高強度黃銅切削抗磨接頭", "高耐壓防爆安全管路材料", "防脫落一體化快插結構", "規格完整相容各廠牌油路"] 
    },
    { 
        id: "p9", category: "pumps", title: "單向運轉給油泵浦馬達組", 
        imgSrc: "images/p28750.png", 
        thumbs: ["images/p28750.png"], 
        desc: "一體化全包覆式單向運轉齒輪幫浦配馬達組。出廠前皆經過嚴苛動平衡測試，運轉噪音極低、算力穩定，專為需要高妥善率的封閉式連續油路打造。", 
        price: "批發採購諮詢", specs: ["馬達與幫浦一體化精密聯軸", "超低運轉震動與噪音控制", "具備連續運轉低溫升特性", "外殼防塵防水絕緣等級高"] 
    },
    { 
        id: "p10", category: "pumps", title: "擺動給油泵浦馬達組", 
        imgSrc: "images/p28751.png", 
        thumbs: ["images/p28751.png"], 
        desc: "將往復擺動油泵與低速高轉矩電機完美結合的動力總成。無須藉由外部轉動件，在通電後即可透過內部凸輪機構自動轉換為高壓強制給油模式。", 
        price: "批發採購諮詢", specs: ["內置高強度抗磨推桿凸輪", "自帶封閉式循環動力總成", "高扭力馬達低速推進不卡死", "簡化機械外圍組裝空間結構"] 
    },
    { 
        id: "p11", category: "pumps", title: "重油擺動給油泵浦馬達組", 
        imgSrc: "images/p28767.png", 
        thumbs: ["images/p28767.png"], 
        desc: "極高黏度重油專用動力幫浦組。採用大出力的重規馬達配合強化齒輪減速機構，專為港口機械、鋼廠高溫齒輪箱等極端重工業環境設計。", 
        price: "出口商專案報價", specs: ["重規高瓦數抗過載防護馬達", "內置高壓縮強制大出油柱塞", "專為超高黏度特殊油質開發", "全金屬雙重防油封防漏結構"] 
    },
    { 
        id: "p12", category: "filters", title: "高精密濾油網與油面計組", 
        imgSrc: "images/p41838.png", 
        thumbs: ["images/p41838.png"], 
        desc: "維良生產之各式油箱周邊配件。包含高透光、耐高溫防爆玻璃油面計，以及初級進油防護濾網，協助操作人員隨時準確掌控機械油位安全線。", 
        price: "現貨庫存供應", specs: ["高透光抗衝擊雙重刻度視窗", "金屬反光背板便於視察油位", "不鏽鋼精密防蟲防雜質網", "附帶高耐油橡膠密合防漏墊"] 
    }
];

let currentCat = 'all';
let currentPage = 1;
const PAGE_SIZE = 6; // 調整為 4 款，12 款商品剛好完美分配為 3 頁

// ==================== 3. 網頁初始化與監聽 ====================
document.addEventListener("DOMContentLoaded", () => {
    renderCats();
    loadProds();
    
    document.getElementById('logoBtn').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.getElementById('menuToggleBtn').addEventListener('click', toggleMenu);
    document.querySelectorAll('.mobile-nav-link').forEach(link => link.addEventListener('click', toggleMenu));
    document.getElementById('closeModalBtn').addEventListener('click', closeModal);
    
    document.getElementById('message').addEventListener('input', function() {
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
        <button data-cat="${c.id}" class="cat-filter-btn px-4 py-2 rounded-lg text-xs font-semibold transition ${
            currentCat === c.id ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-200'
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
        html += `<button data-page="${i}" class="page-btn w-8 h-8 rounded-lg text-xs font-bold transition ${
            currentPage === i ? 'bg-blue-600 text-white shadow' : 'bg-white text-slate-600 hover:bg-slate-200'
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
        btn.addEventListener('click', function() {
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

    // // 檢查使用者是否有勾選「我不是機器人」
    const recaptchaResponse = grecaptcha.getResponse();
    if (!recaptchaResponse) {
        alert("請先勾選『我不是機器人』驗證框。");
        return;
    }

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
