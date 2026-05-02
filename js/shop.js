/* ============================================
   BELUE — js/shop.js
   ============================================ */

let activeCat = 'Todos';

/* ──────── INIT ──────── */
document.addEventListener('DOMContentLoaded', () => {
  applyFlyer();
  renderCatChips();
  renderShop();
  updateCartBadge();
});

/* ──────── FLYER ──────── */
function applyFlyer() {
  const f   = DB.getFlyer();
  const el  = document.getElementById('flyer');
  if (!el) return;
  el.className = `flyer season-${f.season}`;
  document.getElementById('flyer-deco').textContent  = f.deco;
  document.getElementById('flyer-tag').textContent   = f.tag;
  document.getElementById('flyer-title').innerHTML   = f.title;
  document.getElementById('flyer-sub').textContent   = f.sub;
}

/* ──────── CATEGORY CHIPS ──────── */
function renderCatChips() {
  const cats     = ['Todos', ...DB.getCategories()];
  const chipArea = document.getElementById('cat-scroll');
  const sideArea = document.getElementById('sidebar-cats');

  if (chipArea) {
    chipArea.innerHTML = cats.map(c =>
      `<div class="cat-chip ${activeCat === c ? 'active' : ''}" onclick="setCat('${c}')">${c}</div>`
    ).join('');
  }

  if (sideArea) {
    sideArea.innerHTML = DB.getCategories().map(c => `
      <label class="filter-check">
        <input type="checkbox" onchange="setCat('${c}')"
          ${activeCat === 'Todos' || activeCat === c ? 'checked' : ''}>
        ${c}
      </label>`).join('');
  }
}

function setCat(c) {
  activeCat = c;
  renderCatChips();
  renderShop();
}

/* ──────── MAIN RENDER ──────── */
function renderShop() {
  const grid      = document.getElementById('products-grid');
  const countEl   = document.getElementById('prod-count');
  if (!grid) return;

  const search    = (document.getElementById('search-input')?.value || '').toLowerCase();
  const sort      = document.getElementById('sort-select')?.value || 'default';
  const showAvail = document.getElementById('f-disponible')?.checked ?? true;
  const showOOO   = document.getElementById('f-agotado')?.checked ?? false;

  let prods = [...DB.getProducts()];

  if (activeCat !== 'Todos') prods = prods.filter(p => p.cat === activeCat);
  if (search) prods = prods.filter(p =>
    p.name.toLowerCase().includes(search) ||
    p.cat.toLowerCase().includes(search) ||
    p.desc.toLowerCase().includes(search)
  );

  if (!showAvail) prods = prods.filter(p => p.agotado);
  if (!showOOO)   prods = prods.filter(p => !p.agotado);

  if (sort === 'price-asc')  prods.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') prods.sort((a, b) => b.price - a.price);
  if (sort === 'name')       prods.sort((a, b) => a.name.localeCompare(b.name));

  if (countEl) countEl.textContent = `${prods.length} producto${prods.length !== 1 ? 's' : ''}`;

  if (!prods.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🔍</div>
        <p>No encontramos productos con esos filtros.</p>
      </div>`;
    return;
  }

  grid.innerHTML = prods.map(p => buildCard(p)).join('');
}

/* ──────── CARD HTML ──────── */
function buildCard(p) {
  const isWished = wishlist.has(p.id);
  const badgeMap = { best:'Popular', nuevo:'Nuevo', oferta:'Oferta' };
  const badgeHTML = p.agotado
    ? `<span class="pcard-badge badge-agotado">Agotado</span>`
    : p.badge
      ? `<span class="pcard-badge badge-${p.badge}">${badgeMap[p.badge] || p.badge}</span>`
      : '';

  return `
    <div class="pcard ${p.agotado ? 'agotado' : ''}" onclick="openProduct(${p.id})">
      <div class="pcard-img">
        ${badgeHTML}
        <button class="wish-btn ${isWished ? 'liked' : ''}"
          onclick="event.stopPropagation(); toggleWish(${p.id})"
          title="${isWished ? 'Quitar de favoritos' : 'Agregar a favoritos'}">
          ${isWished ? '♥' : '♡'}
        </button>
        ${p.img
          ? `<img src="${p.img}" alt="${p.name}" loading="lazy">`
          : `<span>${p.emoji}</span>`}
      </div>
      <div class="pcard-body">
        <div class="pcard-cat">${p.cat}</div>
        <div class="pcard-name">${p.name}</div>
        <div class="pcard-desc">${p.desc}</div>
        <div class="pcard-footer">
          <span class="pcard-price">RD$${p.price.toLocaleString()}</span>
          <button class="add-btn" ${p.agotado ? 'disabled' : ''}
            onclick="event.stopPropagation(); addToCart(${p.id})"
            title="Agregar al carrito">+</button>
        </div>
      </div>
    </div>`;
}

/* ──────── PRODUCT MODAL ──────── */
function openProduct(id) {
  const p = DB.getProducts().find(x => x.id === id);
  if (!p) return;

  const modal = document.getElementById('modal');
  modal.innerHTML = `
    <button class="modal-close" onclick="closeModal()">✕</button>
    <div class="modal-img">
      ${p.img ? `<img src="${p.img}" alt="${p.name}">` : `<span>${p.emoji}</span>`}
    </div>
    <div class="modal-cat">${p.cat}</div>
    <h2>${p.name}</h2>
    <div class="modal-price">
      RD$${p.price.toLocaleString()}
      ${p.agotado ? '<span style="font-size:.78rem;color:var(--red);font-weight:400;"> — Agotado</span>' : ''}
    </div>
    <p class="modal-desc">${p.desc}</p>
    <p class="modal-wa-note">
      💬 Al hacer clic en "Pedir por WhatsApp" te conectaremos directamente con BeLue para coordinar tu pedido personalizado.
    </p>
    <div class="modal-actions">
      <button class="btn-secondary" onclick="closeModal()">Cerrar</button>
      <button class="btn-primary"
        ${p.agotado ? 'disabled style="opacity:.5;cursor:not-allowed"' : ''}
        onclick="addToCart(${p.id}); closeModal()">
        🛍 Agregar al carrito
      </button>
    </div>`;

  document.getElementById('modal-overlay').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}

/* ──────── MOBILE MENU ──────── */
function toggleMenu() {
  document.getElementById('mobile-menu').classList.toggle('hidden');
}
