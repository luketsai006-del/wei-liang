// ==========================================================================
// 維良企業股份有限公司 (ZEN LOON) - 官方網站核心 JavaScript 邏輯控制檔
// 產品數據已完整對接 Fastener World 維良 12 款主打商品型錄圖片與規格
// ==========================================================================

const EMAILJS_CONFIG = {
    PUBLIC_KEY: "lFYIC4BkAnYxsKJZY",
    SERVICE_ID: "service_5bdfu8p",
    TEMPLATE_ID: "template_yqqgu5r"
};

let translations = {};

if (typeof emailjs !== 'undefined') {
    emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
}

let PRODUCTS = [];
let currentCat = 'all';
let currentPage = 1;
const PAGE_SIZE = 6;
const DEFAULT_LOCALE = 'zh-TW';
let currentLocale = localStorage.getItem('zenloon-locale') || DEFAULT_LOCALE;

function getText(path) {
    const keys = path.split('.');
    let value = translations[currentLocale];
    for (const key of keys) {
        if (!value || typeof value !== 'object' || !(key in value)) {
            value = translations[DEFAULT_LOCALE];
            for (const fallbackKey of keys) {
                if (!value || typeof value !== 'object' || !(fallbackKey in value)) {
                    return path;
                }
                value = value[fallbackKey];
            }
            return value;
        }
        value = value[key];
    }
    return value;
}

function getCategoryLabel(id) {
    const map = {
        all: getText('products.filterAll'),
        lubrication: getText('products.filterLubrication'),
        pumps: getText('products.filterPumps'),
        filters: getText('products.filterFilters')
    };
    return map[id] || id;
}

function getProductCategoryLabel(category) {
    const map = {
        lubrication: getText('products.categoryLubrication'),
        pumps: getText('products.categoryPumps'),
        filters: getText('products.categoryFilters')
    };
    return map[category] || category;
}

function getProductLocaleData(product) {
    const localeData = product?.translations?.[currentLocale];
    if (localeData) return localeData;
    const fallbackData = product?.translations?.[DEFAULT_LOCALE];
    if (fallbackData) return fallbackData;
    return {
        title: product?.title || '',
        desc: product?.desc || '',
        specs: product?.specs || [],
        price: product?.price || ''
    };
}

function getProductTitle(product) {
    return getProductLocaleData(product).title || product.title;
}

function getProductDesc(product) {
    return getProductLocaleData(product).desc || product.desc;
}

function getProductSpecs(product) {
    return getProductLocaleData(product).specs || product.specs || [];
}

function getProductPrice(product) {
    return getProductLocaleData(product).price || product.price;
}

function applyTranslations() {
    const t = translations[currentLocale] || translations[DEFAULT_LOCALE];
    if (!t) return;

    document.documentElement.lang = currentLocale;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.dataset.i18n;
        const value = key.split('.').reduce((obj, part) => obj && obj[part], t);
        if (value) {
            el.textContent = value;
        }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const key = el.dataset.i18nPlaceholder;
        const value = key.split('.').reduce((obj, part) => obj && obj[part], t);
        if (value) {
            el.placeholder = value;
        }
    });

    const subjectSelect = document.getElementById('subject');
    if (subjectSelect) {
        const currentValue = subjectSelect.value;
        subjectSelect.innerHTML = `
            <option value="" disabled ${!currentValue ? 'selected' : ''}>${t.contact.form.selectProject}</option>
            <option value="${t.contact.form.optionLubrication}">${t.contact.form.optionLubrication}</option>
            <option value="${t.contact.form.optionPumps}">${t.contact.form.optionPumps}</option>
            <option value="${t.contact.form.optionFilters}">${t.contact.form.optionFilters}</option>
            <option value="${t.contact.form.optionOther}">${t.contact.form.optionOther}</option>
        `;
        if (currentValue) {
            subjectSelect.value = currentValue;
        }
    }

    document.querySelectorAll('.lang-btn').forEach((btn) => {
        const isActive = btn.dataset.lang === currentLocale;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
    });

    if (document.getElementById('charCount')) {
        const message = document.getElementById('message');
        const count = message ? message.value.length : 0;
        document.getElementById('charCount').textContent = count;
        const charUnit = document.getElementById('charUnit');
        if (charUnit) {
            charUnit.textContent = t.contact.form.charUnit;
        }
    }
}

function setLocale(locale) {
    if (!translations[locale]) return;
    currentLocale = locale;
    localStorage.setItem('zenloon-locale', locale);
    applyTranslations();
    if (PRODUCTS.length) {
        renderCats();
        loadProds();
    }
}

async function loadTranslations() {
    try {
        const response = await fetch('lang.json?_=' + Date.now());
        if (!response.ok) throw new Error('lang.json 載入失敗');
        translations = await response.json();
        const initialLocale = localStorage.getItem('zenloon-locale') || DEFAULT_LOCALE;
        if (translations[initialLocale]) {
            currentLocale = initialLocale;
        }
        initLanguageSwitcher();
        applyTranslations();
        if (PRODUCTS.length) {
            renderCats();
            loadProds();
        }
    } catch (error) {
        console.error('語系檔載入錯誤:', error);
        translations = {
            [DEFAULT_LOCALE]: {
                nav: { home: '首頁', about: '關於我們', products: '產品中心', contact: '聯絡我們' },
                hero: { tag: 'QUALITY & EXCELLENCE', title: '精密集中潤滑系統', accent: '驅動工業機械核心', desc: '研發與製造經驗，提供全系列集中潤滑裝置、空油壓器具、過濾器及各種機器之精密油路配件。', cta: '瀏覽核心產品型錄' },
                about: { tag: 'ABOUT ZEN LOON', title: '堅持卓越品質，值得信賴的空油壓配件戰略夥伴', desc: '維良企業股份有限公司本著多年來的努力與經驗，提供您一系列完整的集中潤滑系統、空油壓器具、過濾器、各種機器之油路配件。', card1Title: '國際認證', card1Text: '全系列核心產品皆通過歐盟 CE 安全認證，符合國際機械防護標準。', card2Title: '誠心服務', card2Text: '真誠期待有機會為您效勞，提供客製化油路設計與完備的配管技術指教。'},
                products: { tag: 'PRODUCT CENTER', title: '核心產品與範疇', empty: '暫無相關產品，歡迎點擊下方發送詢價單諮詢。', detail: '產品詳情', filterAll: '全部產品', filterLubrication: '集中注油機與配管', filterPumps: '給油泵浦與馬達組', filterFilters: '過濾器與油面計', categoryLubrication: '注油與配管', categoryPumps: '泵浦馬達組', categoryFilters: '過濾與周邊' },
                contact: { tag: 'CONTACT US', title: '啟動您的業務採購與諮詢', desc: '不論是批發、出口合作或特定機械精密配件開發，歡迎填寫下方表單，我們將儘速回覆。', form: { name: '公司 / 閣下姓名 *', email: '電子信箱 *', subject: '洽談主旨 *', message: '需求詳情描述 *', placeholderName: '例如：維良公司 陳經理', placeholderEmail: 'example@company.com', selectProject: '請選擇項目', optionLubrication: '集中潤滑給油裝置採購', optionPumps: '各式泵浦與馬達組批發', optionFilters: '管路配件與過濾配件詢價', optionOther: '其他技術指教與經銷合作', messagePlaceholder: '請描述您的機械型號、所需配件類別或預計採購數量...', charUnit: '字', submit: '送出諮詢與詢價單', sending: '詢價單發送中...' }, successAlert: '✨ 詢價單已成功送達維良企業！我們將儘速與您聯繫回信。', errorAlert: '❌ 發送失敗，請確認代碼開頭的金鑰配置與 EmailJS 後台設定是否吻合。', mailSubjectPrefix: '維良官網詢價' },
                modal: { tradeMode: '貿易模式：', specsTitle: '產品精密技術規格', consult: '發送此機械設備詢價單', thumbAlt: '產品縮圖' },
                footer: { company: '維良企業股份有限公司', addressTitle: '公司地址：', phoneTitle: '聯絡電話：', faxTitle: '傳真號碼：', websiteTitle: '官方網址：', copyright: '© 2026 維良企業股份有限公司 (ZEN LOON). All rights reserved. 版權所有 翻印必究' }
            }
        };
        initLanguageSwitcher();
        applyTranslations();
    }
}

function initLanguageSwitcher() {
    document.querySelectorAll('.lang-btn').forEach((button) => {
        button.addEventListener('click', () => {
            setLocale(button.dataset.lang);
        });
    });
    applyTranslations();
}

function renderCats() {
    const cats = [
        { id: 'all', name: getCategoryLabel('all') },
        { id: 'lubrication', name: getCategoryLabel('lubrication') },
        { id: 'pumps', name: getCategoryLabel('pumps') },
        { id: 'filters', name: getCategoryLabel('filters') }
    ];

    document.getElementById('categoryContainer').innerHTML = cats.map(c => `
        <button data-cat="${c.id}" class="cat-filter-btn px-4 py-2 rounded-lg text-xs font-semibold transition ${currentCat === c.id ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-200'}">${c.name}</button>
    `).join('');

    document.querySelectorAll('.cat-filter-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            currentCat = e.target.getAttribute('data-cat');
            currentPage = 1;
            renderCats();
            loadProds();
        });
    });
}

function loadProds() {
    const grid = document.getElementById('productGrid');
    grid.innerHTML = Array(3).fill(`
        <div class="bg-white rounded-xl p-5 space-y-3 shadow-sm animate-pulse border">
            <div class="bg-slate-200 h-40 rounded-lg"></div>
            <div class="h-4 bg-slate-200 rounded w-1/3"></div>
            <div class="h-5 bg-slate-200 rounded w-2/3"></div>
        </div>
    `).join('');

    setTimeout(() => {
        const filtered = PRODUCTS.filter(p => currentCat === 'all' || p.category === currentCat);
        const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

        if (!pageItems.length) {
            grid.innerHTML = `<div class="col-span-full text-center py-12 text-slate-400 text-sm">${getText('products.empty')}</div>`;
            document.getElementById('paginationContainer').innerHTML = '';
            return;
        }

        grid.innerHTML = pageItems.map(p => {
            const title = getProductTitle(p);
            const desc = getProductDesc(p);
            const price = getProductPrice(p);

            return `
            <div data-id="${p.id}" class="prod-card bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md hover:border-blue-500/30 transition flex flex-col justify-between cursor-pointer group">
                <div>
                    <div class="h-40 bg-white overflow-hidden flex items-center justify-center border-b">
                        <img src="${p.imgSrc}" alt="${title}" class="w-full h-full object-contain p-4 group-hover:scale-105 transition duration-300">
                    </div>
                    <div class="p-5 space-y-2">
                        <span class="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                            ${getProductCategoryLabel(p.category)}
                        </span>
                        <h3 class="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">${title}</h3>
                        <p class="text-slate-500 text-xs line-clamp-2 leading-relaxed">${desc}</p>
                    </div>
                </div>
                <div class="px-5 pb-4 pt-2 flex items-center justify-between border-t border-slate-50 text-xs font-semibold">
                    <span class="text-red-600 font-bold" style="color:#b91c1c;">${price}</span>
                    <span class="text-slate-500 group-hover:text-blue-600 group-hover:translate-x-1 transition-all">${getText('products.detail')} &rarr;</span>
                </div>
            </div>
        `;
        }).join('');

        document.querySelectorAll('.prod-card').forEach((card) => {
            card.addEventListener('click', () => openModal(card.getAttribute('data-id')));
        });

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
        html += `<button data-page="${i}" class="page-btn w-8 h-8 rounded-lg text-xs font-bold transition ${currentPage === i ? 'bg-blue-600 text-white shadow' : 'bg-white text-slate-600 hover:bg-slate-200'}">${i}</button>`;
    }
    container.innerHTML = html;

    document.querySelectorAll('.page-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            currentPage = parseInt(e.target.getAttribute('data-page'));
            loadProds();
            document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
        });
    });
}

function openModal(id) {
    const prod = PRODUCTS.find(p => p.id === id);
    if (!prod) return;

    const title = getProductTitle(prod);
    const desc = getProductDesc(prod);
    const specs = getProductSpecs(prod);
    const price = getProductPrice(prod);

    document.getElementById('mainModalImage').innerHTML = `
        <img id="modalBigImg" src="${prod.imgSrc}" alt="${title}" class="w-full h-full object-contain p-4" style="max-height: 100%; max-width: 100%;">
    `;

    const galleryContainer = document.getElementById('thumbGallery');
    galleryContainer.innerHTML = prod.thumbs.map((thumbUrl, i) => `
        <button class="t-btn bg-white border rounded-lg overflow-hidden h-14 flex items-center justify-center hover:bg-slate-50 transition ${i === 0 ? 'active-thumb' : ''}" style="padding: 2px; cursor: pointer;">
            <img src="${thumbUrl}" class="w-full h-full object-cover" alt="${getText('modal.thumbAlt')}">
        </button>
    `).join('');

    const thumbButtons = galleryContainer.querySelectorAll('.t-btn');
    thumbButtons.forEach((btn) => {
        btn.addEventListener('click', function () {
            const clickedImgSrc = this.querySelector('img').getAttribute('src');
            document.getElementById('modalBigImg').setAttribute('src', clickedImgSrc);
            thumbButtons.forEach((b) => b.classList.remove('active-thumb'));
            this.classList.add('active-thumb');
        });
    });

    document.getElementById('modalDetails').innerHTML = `
        <div style="margin-bottom: 1rem;">
            <h3 class="text-xl font-bold text-slate-900">${title}</h3>
            <div class="text-sm font-bold mt-1" style="color: #1e3a8a;">${getText('modal.tradeMode')}${price}</div>
        </div>
        <p class="text-slate-600 text-xs leading-relaxed" style="margin-bottom: 1rem; font-size: 0.85rem; color: #475569;">${desc}</p>
        <div class="space-y-1.5" style="margin-bottom: 1.5rem;">
            <h4 class="text-xs font-bold text-slate-900 uppercase" style="font-size: 0.8rem; margin-bottom: 0.5rem; color: #0f172a;">${getText('modal.specsTitle')}</h4>
            <ul class="grid grid-cols-1 gap-1 text-xs text-slate-600" style="list-style: none; padding: 0; display: flex; flex-direction: column; gap: 0.4rem;">
                ${specs.map(s => `<li style="font-size: 0.85rem; color: #334155;"><span style="color: #2563eb; font-weight: bold; margin-right: 0.25rem;">✓</span> ${s}</li>`).join('')}
            </ul>
        </div>
        <div class="pt-2">
            <a href="#contact" id="modalConsultBtn" class="block text-center bg-blue-600 text-white font-bold py-2 rounded-lg text-xs hover:bg-blue-700 transition" style="display: block; text-align: center; background-color: #1e3a8a; color: white; font-weight: bold; padding: 0.75rem; border-radius: 0.5rem; text-decoration: none; font-size: 0.875rem;">
                ${getText('modal.consult')}
            </a>
        </div>
    `;

    document.getElementById('modalConsultBtn').addEventListener('click', () => {
        closeModal();
        setTimeout(() => {
            const contactSection = document.getElementById('contact');
            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth' });
            }
        }, 150);
    });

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

function sendMail(e) {
    e.preventDefault();

    grecaptcha.enterprise.ready(async () => {
        const token = await grecaptcha.enterprise.execute('6LdR3G8tAAAAAKB7zBaSPdhj4zs4kDfb275O6NY9', { action: 'LOGIN' });
    });

    const btn = document.getElementById('submitBtn');
    btn.disabled = true;
    btn.innerText = getText('contact.form.sending');

    const params = {
        from_name: document.getElementById('from_name').value,
        reply_to: document.getElementById('reply_to').value,
        subject: `[${getText('contact.mailSubjectPrefix')}] ${document.getElementById('subject').value}`,
        message: document.getElementById('message').value
    };

    emailjs.send(EMAILJS_CONFIG.SERVICE_ID, EMAILJS_CONFIG.TEMPLATE_ID, params)
        .then(() => {
            alert(getText('contact.successAlert'));
            document.getElementById('contactForm').reset();
            document.getElementById('charCount').innerText = 0;
        })
        .catch((err) => {
            alert(getText('contact.errorAlert'));
            console.error('EmailJS 錯誤詳情:', err);
        })
        .finally(() => {
            btn.disabled = false;
            btn.innerText = getText('contact.form.submit');
        });
}

document.addEventListener('DOMContentLoaded', () => {
    loadTranslations();

    fetch(`products.json?_=${Date.now()}`)
        .then((response) => {
            if (!response.ok) throw new Error('JSON 載入失敗');
            return response.json();
        })
        .then((data) => {
            PRODUCTS = data;
            if (Object.keys(translations).length) {
                renderCats();
                loadProds();
            }
        })
        .catch((err) => {
            console.error('產品庫載入錯誤:', err);
            document.getElementById('productGrid').innerHTML = '<div class="col-span-full text-center py-12 text-red-500">系統維護中，無法加載型錄。</div>';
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
