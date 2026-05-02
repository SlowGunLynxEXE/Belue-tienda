/* ============================================
   BELUE — js/data.js
   Estado central de la tienda (localStorage)
   ============================================ */

const KEYS = {
  products:   'belue_products',
  categories: 'belue_categories',
  orders:     'belue_orders',
  flyer:      'belue_flyer',
  wishlist:   'belue_wishlist',
  cart:       'belue_cart',
  nextId:     'belue_next_id',
  whatsapp:   'belue_whatsapp',
};

/* ──────── DEFAULTS ──────── */
const DEFAULT_PRODUCTS = [
  { id:1,  name:'Alcancía decorada',      cat:'Resina',     desc:'Personalizada a tu gusto, colores a elegir. Perfecta para cualquier ocasión.', price:450, emoji:'🐷', img:'', badge:'best',  agotado:false },
  { id:2,  name:'Retrato en resina',      cat:'Resina',     desc:'Corazón de resina con tu foto favorita, decorado con flores artesanales.',       price:600, emoji:'🫀', img:'', badge:'nuevo', agotado:false },
  { id:3,  name:'Vaso personalizado',     cat:'Vasos',      desc:'Tu nombre o diseño en vaso de 16oz. Escoge el color y el estilo.',                price:350, emoji:'🥤', img:'', badge:'',     agotado:false },
  { id:4,  name:'Set aretes + collar',    cat:'Bisutería',  desc:'Set completo personalizable. Elige los colores que más te gusten.',              price:550, emoji:'💎', img:'', badge:'best',  agotado:false },
  { id:5,  name:'Llavero personalizado',  cat:'Llaveros',   desc:'Con tu nombre o inicial en resina. Disponible en múltiples diseños y colores.',   price:200, emoji:'🔑', img:'', badge:'',     agotado:false },
  { id:6,  name:'Ganchos para el pelo',   cat:'Accesorios', desc:'Diseños únicos con glitter y perlas hechos a mano para ti.',                     price:180, emoji:'🌸', img:'', badge:'nuevo', agotado:false },
  { id:7,  name:'Decoración cumpleaños',  cat:'Cumpleaños', desc:'Set completo con globos, letras y detalles 100% personalizados.',                price:1200,emoji:'🎉', img:'', badge:'',     agotado:false },
  { id:8,  name:'Retrato con rosas',      cat:'Resina',     desc:'Marco corazón con rosas artesanales y tu foto. Ideal para regalar.',              price:800, emoji:'🌹', img:'', badge:'oferta',agotado:false },
  { id:9,  name:'Collar minimalista',     cat:'Bisutería',  desc:'Delicado y personalizable con tu inicial o nombre. Perfecto para el día a día.', price:280, emoji:'✨', img:'', badge:'',     agotado:false },
  { id:10, name:'Forro de teléfono',      cat:'Papelería',  desc:'Diseño único personalizado. Compatible con varios modelos de teléfono.',          price:320, emoji:'📱', img:'', badge:'nuevo', agotado:false },
  { id:11, name:'Bizcocho decorado',      cat:'Cumpleaños', desc:'Decoración personalizada para tu bizcocho. Haz tu celebración especial.',        price:650, emoji:'🎂', img:'', badge:'',     agotado:false },
  { id:12, name:'Papelería creativa',     cat:'Papelería',  desc:'Agendas, tarjetas y sets diseñados exclusivamente para ti.',                     price:250, emoji:'📝', img:'', badge:'',     agotado:false },
];

const DEFAULT_CATEGORIES = ['Resina','Bisutería','Papelería','Vasos','Llaveros','Cumpleaños','Accesorios'];

const DEFAULT_FLYER = {
  season:  'default',
  title:   'Regalos únicos hechos con amor',
  sub:     'Bisutería · Resina · Papelería creativa — todo personalizable a tu gusto.',
  tag:     'Temporada especial',
  deco:    '♥',
};

const DEFAULT_ORDERS = [
  { id:'#001', client:'María Pérez',   product:'Retrato en resina',       qty:1, total:600,  status:'done',    date:'28 Abr 2026', phone:'' },
  { id:'#002', client:'Carmen López',  product:'Set aretes + collar',     qty:1, total:550,  status:'pending', date:'29 Abr 2026', phone:'' },
  { id:'#003', client:'Ana Jiménez',   product:'Vaso personalizado x2',   qty:2, total:700,  status:'pending', date:'30 Abr 2026', phone:'' },
  { id:'#004', client:'Rosa Medina',   product:'Decoración cumpleaños',   qty:1, total:1200, status:'done',    date:'01 May 2026', phone:'' },
  { id:'#005', client:'Luisa Torres',  product:'Llavero personalizado',   qty:1, total:200,  status:'cancel',  date:'01 May 2026', phone:'' },
];

/* ──────── HELPERS ──────── */
function load(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch { return fallback; }
}
function save(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { console.warn('Storage full?', e); }
}

/* ──────── GETTERS / SETTERS ──────── */
const DB = {
  /* Products */
  getProducts()         { return load(KEYS.products, DEFAULT_PRODUCTS); },
  saveProducts(arr)     { save(KEYS.products, arr); },

  addProduct(p)         { const arr = DB.getProducts(); arr.push(p); DB.saveProducts(arr); },
  updateProduct(updated){ const arr = DB.getProducts().map(p => p.id === updated.id ? updated : p); DB.saveProducts(arr); },
  deleteProduct(id)     { DB.saveProducts(DB.getProducts().filter(p => p.id !== id)); },
  getNextId()           { const id = load(KEYS.nextId, 13); save(KEYS.nextId, id+1); return id; },

  /* Categories */
  getCategories()       { return load(KEYS.categories, DEFAULT_CATEGORIES); },
  saveCategories(arr)   { save(KEYS.categories, arr); },

  /* Orders */
  getOrders()           { return load(KEYS.orders, DEFAULT_ORDERS); },
  saveOrders(arr)       { save(KEYS.orders, arr); },
  addOrder(o)           { const arr = DB.getOrders(); arr.unshift(o); DB.saveOrders(arr); return o; },
  updateOrder(id, s)    { const arr = DB.getOrders().map(o => o.id === id ? {...o, status:s} : o); DB.saveOrders(arr); },

  /* Flyer */
  getFlyer()            { return load(KEYS.flyer, DEFAULT_FLYER); },
  saveFlyer(f)          { save(KEYS.flyer, f); },

  /* Cart */
  getCart()             { return load(KEYS.cart, []); },
  saveCart(arr)         { save(KEYS.cart, arr); },

  /* Wishlist */
  getWishlist()         { return new Set(load(KEYS.wishlist, [])); },
  saveWishlist(set)     { save(KEYS.wishlist, [...set]); },

  /* WhatsApp number */
  getWhatsApp()         { return load(KEYS.whatsapp, '18091234567'); },
  saveWhatsApp(num)     { save(KEYS.whatsapp, num); },
};

/* ──────── SEASONS CONFIG ──────── */
const SEASONS = {
  default:     { label:'General',        deco:'♥',  tag:'Temporada especial' },
  verano:      { label:'Verano',         deco:'☀',  tag:'¡Colección Verano 2026!' },
  navidad:     { label:'Navidad',        deco:'🎄', tag:'Temporada Navideña' },
  primavera:   { label:'Primavera',      deco:'🌸', tag:'Colección Primavera' },
  sanvalentin: { label:'San Valentín',   deco:'💕', tag:'¡Feliz Día de San Valentín!' },
};

/* ──────── TOAST (global) ──────── */
function toast(msg, duration=2500) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), duration);
}
