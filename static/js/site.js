/* ============================================================
   CZ Tuning — Site Engine v2
   Reads from localStorage (set by admin panel) with JSON fallback
   ============================================================ */

const LKEYS = {
  products: 'cz_products',
  services: 'cz_services',
  homepage: 'cz_homepage',
  contact:  'cz_contact',
  seo:      'cz_seo',
};

function lsGet(key) {
  const raw = localStorage.getItem(LKEYS[key]);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

async function fetchJSON(path) {
  try {
    const r = await fetch(path + '?_=' + Date.now());
    if (!r.ok) return null;
    return await r.json();
  } catch { return null; }
}

async function getData(key) {
  // 1. Try localStorage first (admin panel writes here)
  const ls = lsGet(key);
  if (ls) return ls;
  // 2. Fallback to JSON files
  return await fetchJSON('/content/' + key + '.json');
}

async function getProducts() {
  const ls = lsGet('products');
  if (ls) return ls;
  try {
    const idx = await fetchJSON('/content/products/_index.json');
    if (!idx || !idx.length) return [];
    const all = await Promise.all(idx.map(f => fetchJSON('/content/products/' + f)));
    return all.filter(Boolean);
  } catch { return []; }
}

async function getServices() {
  const ls = lsGet('services');
  if (ls) return ls;
  try {
    const idx = await fetchJSON('/content/services/_index.json');
    if (!idx || !idx.length) return [];
    const all = await Promise.all(idx.map(f => fetchJSON('/content/services/' + f)));
    return all.filter(Boolean);
  } catch { return []; }
}

/* ── Cart ── */
let cart = JSON.parse(localStorage.getItem('cz_cart') || '[]');

function saveCart() { localStorage.setItem('cz_cart', JSON.stringify(cart)); }

function addToCart(product) {
  const ex = cart.find(i => i.name === product.name);
  if (ex) ex.qty++;
  else cart.push({ ...product, qty: 1 });
  saveCart(); renderCart(); showCartNotif(product.name);
}

function removeFromCart(name) {
  cart = cart.filter(i => i.name !== name);
  saveCart(); renderCart();
}

function changeQty(name, delta) {
  const item = cart.find(i => i.name === name);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart(); renderCart();
}

function renderCart() {
  const el = document.getElementById('cartItems');
  const footer = document.getElementById('cartFooter');
  const badge = document.getElementById('cartCount');
  if (!el) return;
  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  if (badge) badge.textContent = totalQty;
  if (!cart.length) {
    el.innerHTML = `<div class="empty-cart"><i class="fas fa-shopping-cart"></i><p>Sepetiniz boş</p></div>`;
    if (footer) footer.style.display = 'none';
    return;
  }
  if (footer) footer.style.display = 'block';
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const totEl = document.getElementById('cartTotal');
  if (totEl) totEl.textContent = '₺' + total.toLocaleString('tr-TR');
  el.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-img">
        ${item.image ? `<img src="${item.image}" alt="${item.name}">` : '<i class="fas fa-box"></i>'}
      </div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">₺${(item.price * item.qty).toLocaleString('tr-TR')}</div>
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="changeQty('${item.name.replace(/'/g,"\\'")}', -1)">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${item.name.replace(/'/g,"\\'")}', 1)">+</button>
        </div>
      </div>
      <button class="cart-item-del" onclick="removeFromCart('${item.name.replace(/'/g,"\\'")}')"><i class="fas fa-trash"></i></button>
    </div>
  `).join('');
}

function toggleCart() {
  document.getElementById('cartPanel')?.classList.toggle('open');
  document.getElementById('cartOverlay')?.classList.toggle('open');
}

function showCartNotif(name) {
  const n = document.getElementById('cartNotif');
  if (!n) return;
  n.textContent = `"${name}" sepete eklendi ✓`;
  n.classList.add('show');
  setTimeout(() => n.classList.remove('show'), 3000);
}

function checkoutWA() {
  if (!cart.length) { alert('Sepetiniz boş!'); return; }
  const wa = window._waNumber || '905380681983';
  let msg = '🛒 *CZ Tuning Sipariş*\n\n';
  cart.forEach(i => { msg += `• ${i.name} x${i.qty} — ₺${(i.price * i.qty).toLocaleString('tr-TR')}\n`; });
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  msg += `\n*TOPLAM: ₺${total.toLocaleString('tr-TR')}*`;
  window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, '_blank');
}

function checkout() { alert('💳 Ödeme sayfası yakında aktif olacak.\nŞimdilik WhatsApp ile sipariş verebilirsiniz.'); }

/* ── Hero Slider ── */
let currentSlide = 0, slideTimer;

function goToSlide(n) {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.dot');
  if (!slides.length) return;
  slides[currentSlide].classList.remove('active');
  dots[currentSlide]?.classList.remove('active');
  currentSlide = ((n % slides.length) + slides.length) % slides.length;
  slides[currentSlide].classList.add('active');
  dots[currentSlide]?.classList.add('active');
}

function changeSlide(dir) { goToSlide(currentSlide + dir); resetTimer(); }

function resetTimer() {
  clearInterval(slideTimer);
  slideTimer = setInterval(() => goToSlide(currentSlide + 1), 5000);
}

/* ── Render products ── */
let allProducts = [];

function renderProducts(products) {
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  const active = (products || []).filter(p => p.active !== false).sort((a, b) => (a.order || 0) - (b.order || 0));
  if (!active.length) {
    grid.innerHTML = '<p style="color:#888;grid-column:1/-1;text-align:center;padding:40px 20px">Henüz ürün eklenmedi. <a href="/admin" style="color:var(--y)">Admin panelinden ürün ekleyin.</a></p>';
    return;
  }
  const catL = {pickup:'Pickup',offroad:'Off-Road',protection:'Koruma',lighting:'LED',wheels:'Jant',recovery:'Vinç',exterior:'Dış',interior:'İç'};
  const badgeH = {new:"<span class='p-badge new'>YENİ</span>",sale:"<span class='p-badge sale'>İNDİRİM</span>",bestseller:"<span class='p-badge' style='background:#27AE60;color:#fff'>ÇOK SATAN</span>",featured:"<span class='p-badge'>ÖZEL</span>"};

  grid.innerHTML = active.map(p => {
    const safeP = JSON.stringify({name:p.name,price:p.price,image:p.image||'',brand:p.brand||''}).replace(/'/g,"\\'");
    return `
    <div class="product-card">
      ${p.badge ? (badgeH[p.badge] || `<span class="p-badge">${p.badge}</span>`) : ''}
      <div class="p-img">
        ${p.image ? `<img src="${p.image}" alt="${p.name}" loading="lazy">` : '<i class="fas fa-car"></i>'}
      </div>
      <div class="p-info">
        ${p.brand ? `<div class="p-brand">${p.brand}</div>` : ''}
        <div class="p-name">${p.name}</div>
        ${p.compat ? `<div class="p-compat"><i class="fas fa-check-circle"></i> ${p.compat}</div>` : ''}
        ${p.desc ? `<div class="p-desc">${p.desc}</div>` : ''}
        <div class="p-footer">
          <div class="p-price">
            ${p.oldPrice ? `<span class="p-old">₺${Number(p.oldPrice).toLocaleString('tr-TR')}</span>` : ''}
            ₺${Number(p.price).toLocaleString('tr-TR')}
          </div>
          <button class="add-btn" onclick='addToCart(${safeP})'>
            <i class="fas fa-cart-plus"></i> Sepete Ekle
          </button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function filterCategory(cat) {
  if (!cat) renderProducts(allProducts);
  else renderProducts(allProducts.filter(p => p.category === cat));
  document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  // Update active chip
  document.querySelectorAll('.cat-chip').forEach(c => c.classList.remove('active'));
  event?.target?.closest('.cat-chip')?.classList.add('active');
}

function searchProducts() {
  const q = document.getElementById('searchInput')?.value.toLowerCase().trim();
  if (!q) { renderProducts(allProducts); return; }
  renderProducts(allProducts.filter(p =>
    (p.name||'').toLowerCase().includes(q) ||
    (p.brand||'').toLowerCase().includes(q) ||
    (p.compat||'').toLowerCase().includes(q) ||
    (p.desc||'').toLowerCase().includes(q)
  ));
  document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
}

function renderServices(services) {
  const el = document.getElementById('servicesGrid');
  if (!el) return;
  const active = (services || []).filter(s => s.active !== false);
  if (!active.length) { el.closest('.services-section')?.remove(); return; }
  el.innerHTML = active.map(s => `
    <div class="service-card">
      <div class="service-icon"><i class="${s.icon || 'fas fa-tools'}"></i></div>
      <h3>${s.title || s.name}</h3>
      <p>${s.desc || ''}</p>
    </div>`).join('');
}

function applyContact(c) {
  if (!c) return;
  window._waNumber = c.whatsapp || '905380681983';
  const phone = c.phone || '05380681983';
  document.querySelectorAll('.js-phone').forEach(el => { el.textContent = phone; el.href = 'tel:' + phone; });
  document.querySelectorAll('.js-wa-link').forEach(el => { el.href = 'https://wa.me/' + (c.whatsapp || '905380681983'); });
  document.querySelectorAll('.js-address').forEach(el => el.textContent = c.address || '');
  document.querySelectorAll('.js-hours').forEach(el => el.innerHTML = (c.hours || '').replace(/\n/g, '<br>'));
  document.querySelectorAll('.js-email').forEach(el => { el.textContent = c.email || ''; el.href = 'mailto:' + (c.email || ''); });
  if (c.instagram) document.querySelectorAll('.js-insta').forEach(el => { el.href = c.instagram; el.style.display = ''; });
  if (c.facebook)  document.querySelectorAll('.js-fb').forEach(el => { el.href = c.facebook; el.style.display = ''; });
  if (c.youtube)   document.querySelectorAll('.js-yt').forEach(el => { el.href = c.youtube; el.style.display = ''; });
}

function applyHomepage(hp) {
  if (!hp) return;
  const el = id => document.getElementById(id);
  if (hp.heroTitle1 && el('heroTitle')) el('heroTitle').childNodes[0] && (el('heroTitle').childNodes[0].textContent = hp.heroTitle1);
  if (hp.heroTitle2 && el('heroTitle')) { const em = el('heroTitle').querySelector('em'); if(em) em.textContent = hp.heroTitle2; }
  if (hp.heroSubtitle && el('heroSubtitle')) el('heroSubtitle').textContent = hp.heroSubtitle;
  if (hp.heroDesc && el('heroDesc')) el('heroDesc').textContent = hp.heroDesc;
  if (hp.heroBtnText && el('heroBtnText')) el('heroBtnText').textContent = hp.heroBtnText;
  if (hp.aboutTitle && el('aboutTitle')) el('aboutTitle').innerHTML = hp.aboutTitle.replace('CZ TUNING', '<em>CZ TUNING</em>');
  if (hp.aboutText && el('aboutText')) el('aboutText').textContent = hp.aboutText;
  if (hp.heroBg) { const bg = document.querySelector('.hero-bg-main'); if (bg) bg.style.backgroundImage = `url('${hp.heroBg}')`; }
}

function applySeo(seo) {
  if (!seo) return;
  if (seo.siteTitle) document.title = seo.siteTitle;
  if (seo.metaDesc) { let m = document.querySelector('meta[name="description"]'); if (!m) { m = document.createElement('meta'); m.name='description'; document.head.appendChild(m); } m.content = seo.metaDesc; }
  if (seo.footerText) { const el = document.getElementById('footerText'); if(el) el.textContent = seo.footerText; }
  if (seo.brands) {
    const brands = Array.isArray(seo.brands) ? seo.brands : seo.brands.split(',').map(b=>b.trim()).filter(Boolean);
    const track = document.getElementById('brandsTrack');
    if (track && brands.length) {
      const doubled = [...brands, ...brands];
      track.innerHTML = doubled.map(b => `<span class="brand-item">${b}</span>`).join('');
    }
  }
}

/* ── Init ── */
async function init() {
  const [homepage, contact, seo, products, services] = await Promise.all([
    getData('homepage'),
    getData('contact'),
    getData('seo'),
    getProducts(),
    getServices(),
  ]);

  applySeo(seo);
  applyContact(contact);
  applyHomepage(homepage);
  allProducts = products || [];
  renderProducts(allProducts);
  renderServices(services);
  renderCart();
  resetTimer();

  document.getElementById('searchInput')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') searchProducts();
  });

  // Remove loader
  setTimeout(() => {
    const loader = document.getElementById('pageLoader');
    if (loader) { loader.style.opacity = '0'; setTimeout(() => loader.remove(), 400); }
  }, 300);
}

document.addEventListener('DOMContentLoaded', init);
