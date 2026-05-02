/* ============================================
   BELUE — js/admin.js
   Panel de administración
   ============================================ */

let _newImgData = '';
let _editingProduct = null;
let _selectedSeason = DB.getFlyer().season;

/* ──────── TAB ROUTING ──────── */
function showTab(tab, el) {
  document.querySelectorAll('.admin-menu-item').forEach(i => i.classList.remove('active'));
  if (el) el.classList.add('active');
  const content = document.getElementById('admin-content');
  const renders = {
    dashboard:   renderDashboard,
    products:    renderAdminProducts,
    'add-product': renderAddProduct,
    categories:  renderCategories,
    flyer:       renderFlyerEditor,
    orders:      renderOrders,
    settings:    renderSettings,
  };
  if (renders[tab]) renders[tab](content);
}

/* ──────── DASHBOARD ──────── */
function renderDashboard(c) {
  const orders   = DB.getOrders();
  const products = DB.getProducts();
  const revenue  = orders.filter(o => o.status === 'done').reduce((s, o) => s + o.total, 0);
  const pending  = orders.filter(o => o.status === 'pending').length;
  const agotados = products.filter(p => p.agotado).length;

  c.innerHTML = `
    <h2 class="admin-page-title">Dashboard</h2>
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-label">Ingresos totales</div>
        <div class="metric-val">RD$${revenue.toLocaleString()}</div>
        <div class="metric-sub">Pedidos completados</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Pedidos pendientes</div>
        <div class="metric-val">${pending}</div>
        <div class="metric-sub ${pending > 3 ? 'down' : ''}">Por atender</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Total productos</div>
        <div class="metric-val">${products.length}</div>
        <div class="metric-sub neutral">${agotados} agotados</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Categorías</div>
        <div class="metric-val">${DB.getCategories().length}</div>
        <div class="metric-sub">activas</div>
      </div>
    </div>

    <div class="table-card">
      <div class="table-card-header">
        <h3>Pedidos recientes</h3>
        <button class="btn-sm" onclick="showTab('orders', document.querySelectorAll('.admin-menu-item')[5])">Ver todos →</button>
      </div>
      <table class="data-table">
        <thead><tr>
          <th>ID</th><th>Cliente</th><th>Producto</th><th>Total</th><th>Estado</th><th>Fecha</th>
        </tr></thead>
        <tbody>
          ${orders.slice(0, 6).map(o => `
            <tr>
              <td class="td-bold">${o.id}</td>
              <td>${o.client}</td>
              <td class="td-truncate">${o.product}</td>
              <td class="td-price">RD$${o.total.toLocaleString()}</td>
              <td><span class="status-badge status-${o.status}">${statusLabel(o.status)}</span></td>
              <td>${o.date}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

/* ──────── PRODUCTS ──────── */
function renderAdminProducts(c) {
  const products = DB.getProducts();
  c.innerHTML = `
    <div class="admin-top-bar">
      <h2 class="admin-page-title" style="margin:0">Productos (${products.length})</h2>
      <button class="btn-primary btn-sm" onclick="showTab('add-product', document.querySelectorAll('.admin-menu-item')[2])">+ Agregar nuevo</button>
    </div>
    <div class="admin-products-grid">
      ${products.map(p => `
        <div class="apcard">
          <div class="apcard-img">
            ${p.img ? `<img src="${p.img}" alt="${p.name}">` : `<span>${p.emoji}</span>`}
            ${p.agotado ? '<div class="apcard-overlay">Agotado</div>' : ''}
          </div>
          <div class="apcard-body">
            <div class="apcard-name">${p.name}</div>
            <div class="apcard-meta">RD$${p.price.toLocaleString()} · ${p.cat}</div>
            <div class="apcard-actions">
              <button class="icon-btn warn" onclick="toggleAgotado(${p.id})">${p.agotado ? '✓ Activar' : '⊘ Agotar'}</button>
              <button class="icon-btn" onclick="editProduct(${p.id})">✏ Editar</button>
              <button class="icon-btn danger" onclick="deleteProduct(${p.id})">✕</button>
            </div>
          </div>
        </div>`).join('')}
    </div>`;
}

function toggleAgotado(id) {
  const p = DB.getProducts().find(x => x.id === id);
  if (!p) return;
  p.agotado = !p.agotado;
  DB.updateProduct(p);
  renderAdminProducts(document.getElementById('admin-content'));
  toast(p.name + (p.agotado ? ' marcado como agotado' : ' disponible nuevamente'));
}

function deleteProduct(id) {
  if (!confirm('¿Eliminar este producto? Esta acción no se puede deshacer.')) return;
  DB.deleteProduct(id);
  renderAdminProducts(document.getElementById('admin-content'));
  toast('Producto eliminado');
}

function editProduct(id) {
  _editingProduct = DB.getProducts().find(x => x.id === id);
  showTab('add-product', document.querySelectorAll('.admin-menu-item')[2]);
}

/* ──────── ADD / EDIT PRODUCT ──────── */
function renderAddProduct(c) {
  const editing = _editingProduct;
  const cats    = DB.getCategories();
  _newImgData   = '';

  c.innerHTML = `
    <h2 class="admin-page-title">${editing ? 'Editar producto' : 'Agregar nuevo producto'}</h2>
    <div class="add-form-card">
      <div class="form-group">
        <label>Nombre del producto *</label>
        <input class="form-input" id="np-name" placeholder="Ej: Vaso personalizado corazón"
          value="${editing ? editing.name : ''}">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Categoría *</label>
          <select class="form-select" id="np-cat">
            ${cats.map(c2 => `<option ${editing && editing.cat === c2 ? 'selected' : ''}>${c2}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Precio (RD$) *</label>
          <input class="form-input" id="np-price" type="number" placeholder="350"
            value="${editing ? editing.price : ''}">
        </div>
      </div>
      <div class="form-group">
        <label>Descripción</label>
        <textarea class="form-textarea" id="np-desc" placeholder="Describe el producto, materiales, opciones de personalización...">${editing ? editing.desc : ''}</textarea>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Emoji (si no hay foto)</label>
          <input class="form-input" id="np-emoji" placeholder="🎁" style="width:80px"
            value="${editing ? editing.emoji : '🎁'}">
        </div>
        <div class="form-group">
          <label>Badge destacado</label>
          <select class="form-select" id="np-badge">
            <option value="">Sin badge</option>
            <option value="nuevo"  ${editing && editing.badge==='nuevo'  ? 'selected':''}>Nuevo</option>
            <option value="best"   ${editing && editing.badge==='best'   ? 'selected':''}>Popular</option>
            <option value="oferta" ${editing && editing.badge==='oferta' ? 'selected':''}>Oferta</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label>Imagen del producto</label>
        <div class="img-upload-zone" id="upload-zone">
          <input type="file" accept="image/*" onchange="previewImage(event)">
          <div class="upload-icon">📸</div>
          <div>Haz clic para subir una foto</div>
          <div style="font-size:.72rem;margin-top:.25rem;opacity:.7">PNG, JPG, WEBP — Max 5MB</div>
        </div>
        <div class="img-preview-box" id="img-preview-box" ${editing && editing.img ? '' : 'style="display:none"'}>
          ${editing && editing.img ? `<img src="${editing.img}" id="img-preview">` : '<img id="img-preview">'}
        </div>
      </div>
      <div style="display:flex;gap:.75rem;margin-top:.5rem;">
        <button class="btn-primary" onclick="saveProduct()">${editing ? '💾 Guardar cambios' : '+ Guardar producto'}</button>
        ${editing ? `<button class="btn-secondary" onclick="cancelEdit()">Cancelar edición</button>` : ''}
      </div>
    </div>`;
}

function previewImage(e) {
  const f = e.target.files[0];
  if (!f) return;
  if (f.size > 5 * 1024 * 1024) { toast('⚠ La imagen es demasiado grande (máx 5MB)'); return; }
  const reader = new FileReader();
  reader.onload = ev => {
    _newImgData = ev.target.result;
    const previewBox = document.getElementById('img-preview-box');
    const previewImg = document.getElementById('img-preview');
    previewImg.src = ev.target.result;
    previewBox.style.display = 'block';
    document.getElementById('upload-zone').style.display = 'none';
  };
  reader.readAsDataURL(f);
}

function saveProduct() {
  const name  = document.getElementById('np-name').value.trim();
  const price = parseInt(document.getElementById('np-price').value);
  if (!name)  { toast('⚠ Escribe el nombre del producto'); return; }
  if (!price) { toast('⚠ Escribe el precio'); return; }

  if (_editingProduct) {
    // UPDATE
    const updated = {
      ..._editingProduct,
      name,
      cat:   document.getElementById('np-cat').value,
      price,
      desc:  document.getElementById('np-desc').value || 'Producto personalizable.',
      emoji: document.getElementById('np-emoji').value || '🎁',
      badge: document.getElementById('np-badge').value,
      img:   _newImgData || _editingProduct.img,
    };
    DB.updateProduct(updated);
    toast(`✓ "${name}" actualizado`);
  } else {
    // NEW
    const p = {
      id:      DB.getNextId(),
      name,
      cat:     document.getElementById('np-cat').value,
      price,
      desc:    document.getElementById('np-desc').value || 'Producto personalizable.',
      emoji:   document.getElementById('np-emoji').value || '🎁',
      img:     _newImgData || '',
      badge:   document.getElementById('np-badge').value,
      agotado: false,
    };
    DB.addProduct(p);
    toast(`✓ "${name}" agregado`);
  }

  _editingProduct = null;
  _newImgData = '';
  showTab('products', document.querySelectorAll('.admin-menu-item')[1]);
}

function cancelEdit() {
  _editingProduct = null;
  showTab('products', document.querySelectorAll('.admin-menu-item')[1]);
}

/* ──────── CATEGORIES ──────── */
function renderCategories(c) {
  const cats = DB.getCategories();
  c.innerHTML = `
    <h2 class="admin-page-title">Categorías</h2>
    <div style="display:flex;gap:.75rem;margin-bottom:1.25rem;max-width:400px">
      <input class="form-input" id="new-cat-input" placeholder="Nueva categoría..."
        onkeydown="if(event.key==='Enter')addCategory()">
      <button class="btn-primary" onclick="addCategory()">Agregar</button>
    </div>
    <div class="cats-list">
      ${cats.map(cat => `
        <div class="cat-item">
          <span class="cat-item-name">${cat}</span>
          <div style="display:flex;align-items:center;gap:.75rem">
            <span class="cat-item-meta">${DB.getProducts().filter(p => p.cat === cat).length} productos</span>
            <button class="icon-btn danger" onclick="deleteCategory('${cat}')">✕ Eliminar</button>
          </div>
        </div>`).join('')}
    </div>`;
}

function addCategory() {
  const v = document.getElementById('new-cat-input').value.trim();
  if (!v) { toast('Escribe el nombre de la categoría'); return; }
  const cats = DB.getCategories();
  if (cats.includes(v)) { toast('Esa categoría ya existe'); return; }
  cats.push(v);
  DB.saveCategories(cats);
  renderCategories(document.getElementById('admin-content'));
  toast(`✓ Categoría "${v}" creada`);
}

function deleteCategory(cat) {
  if (DB.getProducts().some(p => p.cat === cat)) {
    toast('⚠ Primero cambia la categoría de los productos que la usan'); return;
  }
  if (!confirm(`¿Eliminar la categoría "${cat}"?`)) return;
  DB.saveCategories(DB.getCategories().filter(c => c !== cat));
  renderCategories(document.getElementById('admin-content'));
  toast(`Categoría "${cat}" eliminada`);
}

/* ──────── FLYER EDITOR ──────── */
function renderFlyerEditor(c) {
  const f = DB.getFlyer();
  _selectedSeason = f.season;

  c.innerHTML = `
    <h2 class="admin-page-title">Editor de Flyer</h2>
    <div class="flyer-editor-card">
      <h3>Vista previa</h3>
      <div class="flyer-preview season-${_selectedSeason}" id="fly-preview">
        <div class="flyer-preview-text">
          <h4 id="fly-prev-title">${f.title}</h4>
          <p id="fly-prev-sub">${f.sub}</p>
        </div>
        <div class="flyer-preview-deco" id="fly-prev-deco">${f.deco}</div>
      </div>

      <h3>Temporada</h3>
      <div class="season-picker">
        ${Object.entries(SEASONS).map(([k,v]) => `
          <div class="season-opt ${_selectedSeason === k ? 'selected' : ''}"
            onclick="selectSeason('${k}')">
            <div class="s-icon">${v.deco}</div>
            <div class="s-label">${v.label}</div>
          </div>`).join('')}
      </div>

      <div class="form-group">
        <label>Título principal</label>
        <input class="form-input" id="fly-title" value="${f.title}"
          oninput="document.getElementById('fly-prev-title').innerHTML=this.value">
      </div>
      <div class="form-group">
        <label>Subtítulo</label>
        <input class="form-input" id="fly-sub" value="${f.sub}"
          oninput="document.getElementById('fly-prev-sub').textContent=this.value">
      </div>
      <div class="form-group">
        <label>Etiqueta superior</label>
        <input class="form-input" id="fly-tag" value="${f.tag}">
      </div>
      <button class="btn-primary" onclick="saveFlyer()">💾 Guardar y publicar</button>
    </div>`;
}

function selectSeason(s) {
  _selectedSeason = s;
  document.querySelectorAll('.season-opt').forEach((el, i) => {
    el.classList.toggle('selected', Object.keys(SEASONS)[i] === s);
  });
  const prev = document.getElementById('fly-preview');
  prev.className = `flyer-preview season-${s}`;
  document.getElementById('fly-prev-deco').textContent = SEASONS[s].deco;
  if (!document.getElementById('fly-tag').value || document.getElementById('fly-tag').value === DB.getFlyer().tag) {
    document.getElementById('fly-tag').value = SEASONS[s].tag;
  }
}

function saveFlyer() {
  const flyer = {
    season: _selectedSeason,
    title:  document.getElementById('fly-title').value,
    sub:    document.getElementById('fly-sub').value,
    tag:    document.getElementById('fly-tag').value,
    deco:   SEASONS[_selectedSeason].deco,
  };
  DB.saveFlyer(flyer);
  toast('✓ Flyer actualizado y publicado');
}

/* ──────── ORDERS ──────── */
function renderOrders(c) {
  const orders = DB.getOrders();
  const filter = document.createElement('div');

  c.innerHTML = `
    <div class="admin-top-bar">
      <h2 class="admin-page-title" style="margin:0">Pedidos (${orders.length})</h2>
      <div style="display:flex;gap:.5rem">
        <select class="form-select" style="width:auto" id="order-filter" onchange="renderOrders(document.getElementById('admin-content'))">
          <option value="all">Todos</option>
          <option value="pending">Pendientes</option>
          <option value="done">Completados</option>
          <option value="cancel">Cancelados</option>
        </select>
      </div>
    </div>
    <div class="table-card">
      <table class="data-table">
        <thead><tr>
          <th>ID</th><th>Cliente</th><th>Producto</th>
          <th>Total</th><th>Estado</th><th>Fecha</th><th>Acción</th>
        </tr></thead>
        <tbody>
          ${orders.map(o => `
            <tr>
              <td class="td-bold">${o.id}</td>
              <td>${o.client}</td>
              <td class="td-truncate" title="${o.product}">${o.product}</td>
              <td class="td-price">RD$${o.total.toLocaleString()}</td>
              <td><span class="status-badge status-${o.status}">${statusLabel(o.status)}</span></td>
              <td>${o.date}</td>
              <td>
                ${o.status === 'pending' ? `
                  <button class="icon-btn success" onclick="updateOrderStatus('${o.id}','done')">✓ Listo</button>
                  <button class="icon-btn danger"  onclick="updateOrderStatus('${o.id}','cancel')">✕</button>
                ` : '—'}
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

function updateOrderStatus(id, status) {
  DB.updateOrder(id, status);
  renderOrders(document.getElementById('admin-content'));
  toast(`Pedido ${id} marcado como ${statusLabel(status)}`);
}

/* ──────── SETTINGS ──────── */
function renderSettings(c) {
  c.innerHTML = `
    <h2 class="admin-page-title">Ajustes</h2>

    <div class="settings-card">
      <h3>📱 WhatsApp para pedidos</h3>
      <div class="form-group">
        <label>Número de WhatsApp (sin + ni espacios)</label>
        <input class="form-input" id="wa-num" value="${DB.getWhatsApp()}" placeholder="18091234567" style="max-width:260px">
        <p style="font-size:.72rem;color:var(--muted);margin-top:.3rem">Ejemplo: 18091234567 (país + número)</p>
      </div>
      <button class="btn-primary" onclick="saveWhatsApp()">Guardar número</button>
    </div>

    <div class="settings-card">
      <h3>🔐 Cambiar contraseña admin</h3>
      <div class="form-group">
        <label>Nueva contraseña</label>
        <input class="form-input" type="password" id="new-pass" placeholder="Mínimo 6 caracteres" style="max-width:260px">
      </div>
      <div class="form-group">
        <label>Confirmar contraseña</label>
        <input class="form-input" type="password" id="conf-pass" placeholder="Repite la contraseña" style="max-width:260px">
      </div>
      <button class="btn-primary" onclick="changePassword()">Guardar contraseña</button>
    </div>

    <div class="settings-card">
      <h3>🗄 Datos del sistema</h3>
      <p style="font-size:.82rem;color:var(--muted);margin-bottom:1rem">Los datos se guardan localmente en este navegador.</p>
      <div style="display:flex;gap:.75rem;flex-wrap:wrap">
        <button class="btn-sm btn-danger" onclick="resetData()">⚠ Resetear todo</button>
      </div>
    </div>`;
}

function saveWhatsApp() {
  const num = document.getElementById('wa-num').value.replace(/\D/g, '');
  if (!num) { toast('⚠ Escribe un número válido'); return; }
  DB.saveWhatsApp(num);
  toast('✓ Número de WhatsApp guardado');
}

function changePassword() {
  const np = document.getElementById('new-pass').value;
  const cp = document.getElementById('conf-pass').value;
  if (np.length < 6) { toast('⚠ La contraseña debe tener mínimo 6 caracteres'); return; }
  if (np !== cp) { toast('⚠ Las contraseñas no coinciden'); return; }
  localStorage.setItem('belue_creds', JSON.stringify({ user: 'admin', pass: np }));
  toast('✓ Contraseña actualizada');
}

function resetData() {
  if (!confirm('⚠ Esto eliminará TODOS los productos, pedidos y configuración. ¿Estás segura?')) return;
  Object.values(KEYS).forEach(k => localStorage.removeItem(k));
  toast('Datos reseteados. Recargando...');
  setTimeout(() => location.reload(), 1500);
}

/* ──────── HELPERS ──────── */
function statusLabel(s) {
  return s === 'done' ? 'Completado' : s === 'pending' ? 'Pendiente' : 'Cancelado';
}
