/* ============================================
   BELUE — js/cart.js
   ============================================ */

let wishlist = DB.getWishlist();

/* ──────── CART OPEN / CLOSE ──────── */
function openCart()  {
  document.getElementById('drawer-overlay').classList.remove('hidden');
  document.getElementById('cart-drawer').classList.remove('hidden');
  renderCart();
}
function closeCart() {
  document.getElementById('drawer-overlay').classList.add('hidden');
  document.getElementById('cart-drawer').classList.add('hidden');
}

/* ──────── ADD TO CART ──────── */
function addToCart(id) {
  const products = DB.getProducts();
  const p = products.find(x => x.id === id);
  if (!p || p.agotado) return;

  const cart = DB.getCart();
  const existing = cart.find(c => c.id === id);
  if (existing) existing.qty++;
  else cart.push({ id, qty: 1 });

  DB.saveCart(cart);
  updateCartBadge();
  toast(`✓ ${p.name} agregado al carrito`);
}

/* ──────── CHANGE QTY ──────── */
function changeQty(id, delta) {
  const cart = DB.getCart();
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    const updated = cart.filter(c => c.id !== id);
    DB.saveCart(updated);
  } else {
    DB.saveCart(cart);
  }
  updateCartBadge();
  renderCart();
}

/* ──────── REMOVE ──────── */
function removeFromCart(id) {
  DB.saveCart(DB.getCart().filter(c => c.id !== id));
  updateCartBadge();
  renderCart();
}

/* ──────── BADGE ──────── */
function updateCartBadge() {
  const total = DB.getCart().reduce((s, c) => s + c.qty, 0);
  const badge = document.getElementById('cart-badge');
  if (badge) badge.textContent = total;
}

/* ──────── WISHLIST ──────── */
function toggleWish(id) {
  if (wishlist.has(id)) wishlist.delete(id);
  else wishlist.add(id);
  DB.saveWishlist(wishlist);
  renderShop();
}

/* ──────── CHECKOUT → WHATSAPP ──────── */
function checkout() {
  const cart    = DB.getCart();
  const products = DB.getProducts();
  if (!cart.length) return;

  const waNum   = DB.getWhatsApp();
  const lines   = cart.map(c => {
    const p = products.find(x => x.id === c.id);
    return p ? `• ${p.name} x${c.qty} — RD$${p.price * c.qty}` : '';
  }).filter(Boolean);

  const subtotal = cart.reduce((s, c) => {
    const p = products.find(x => x.id === c.id);
    return s + (p ? p.price * c.qty : 0);
  }, 0);

  const msg = encodeURIComponent(
    `¡Hola BeLue! 👋 Me gustaría hacer el siguiente pedido:\n\n${lines.join('\n')}\n\n*Total: RD$${subtotal.toLocaleString()}*\n\n¿Pueden confirmar disponibilidad?`
  );

  // Save order
  const orderId = '#' + String(DB.getOrders().length + 1).padStart(3, '0');
  DB.addOrder({
    id: orderId,
    client: 'Cliente web',
    product: cart.map(c => { const p = products.find(x=>x.id===c.id); return p ? p.name+' x'+c.qty : ''; }).filter(Boolean).join(', '),
    qty: cart.reduce((s,c)=>s+c.qty,0),
    total: subtotal,
    status: 'pending',
    date: new Date().toLocaleDateString('es-DO', { day:'2-digit', month:'short', year:'numeric' }),
    phone: ''
  });

  DB.saveCart([]);
  updateCartBadge();
  closeCart();
  toast('¡Redirigiendo a WhatsApp! 💬');
  setTimeout(() => window.open(`https://wa.me/${waNum}?text=${msg}`, '_blank'), 500);
}

/* ──────── RENDER CART ──────── */
function renderCart() {
  const cart     = DB.getCart();
  const products = DB.getProducts();
  const itemsEl  = document.getElementById('cart-items');
  const footerEl = document.getElementById('cart-footer');

  if (!itemsEl) return;

  if (!cart.length) {
    itemsEl.innerHTML = `<div class="empty-cart"><div class="empty-icon">🛍</div><p>Tu carrito está vacío</p></div>`;
    if (footerEl) footerEl.innerHTML = '';
    return;
  }

  itemsEl.innerHTML = cart.map(c => {
    const p = products.find(x => x.id === c.id);
    if (!p) return '';
    return `
      <div class="cart-item">
        <div class="cart-item-img">
          ${p.img ? `<img src="${p.img}" alt="${p.name}">` : `<span>${p.emoji}</span>`}
        </div>
        <div class="cart-item-info">
          <div class="cart-item-name">${p.name}</div>
          <div class="cart-item-price">RD$${p.price.toLocaleString()} c/u</div>
        </div>
        <div class="cart-qty">
          <button class="qty-btn" onclick="changeQty(${p.id}, -1)">−</button>
          <span class="qty-num">${c.qty}</span>
          <button class="qty-btn" onclick="changeQty(${p.id}, 1)">+</button>
        </div>
        <button class="cart-remove" onclick="removeFromCart(${p.id})" title="Quitar">✕</button>
      </div>`;
  }).join('');

  const subtotal = cart.reduce((s, c) => {
    const p = products.find(x => x.id === c.id);
    return s + (p ? p.price * c.qty : 0);
  }, 0);
  const totalItems = cart.reduce((s, c) => s + c.qty, 0);

  if (footerEl) {
    footerEl.innerHTML = `
      <div class="cart-summary-row"><span>Subtotal (${totalItems} items)</span><span>RD$${subtotal.toLocaleString()}</span></div>
      <div class="cart-summary-row"><span>Envío</span><span>A coordinar</span></div>
      <div class="cart-total"><span>Total</span><span>RD$${subtotal.toLocaleString()}</span></div>
      <button class="btn-whatsapp" onclick="checkout()">
        <span>💬</span> Pedir por WhatsApp
      </button>`;
  }
}

/* Init badge on load */
document.addEventListener('DOMContentLoaded', updateCartBadge);
