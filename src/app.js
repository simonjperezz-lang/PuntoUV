import { CONFIG } from './config.js';

const STORAGE_KEY = 'puntouv_cart_v1';
let products = [];
let cart = loadCart();

const fmt = (n) => new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0
}).format(Number(n) || 0);

// Fallback demo si todavía no está conectada la planilla CSV
const DEMO_PRODUCTS = [
  { id: 'uv-01', name: 'Adam', category: 'UV400', price: 25000, image: '/images/uv-01.jpg' },
  { id: 'uv-02', name: 'Arizona', category: 'UV400', price: 25000, image: '/images/uv-02.jpg' },
  { id: 'uv-03', name: 'Aruba', category: 'UV400', price: 25000, image: '/images/uv-03.jpg' },
  { id: 'uv-04', name: 'Austin', category: 'UV400', price: 25000, image: '/images/uv-04.jpg' },
  { id: 'uv-05', name: 'Barry', category: 'UV400', price: 25000, image: '/images/uv-05.jpg' },
  { id: 'uv-06', name: 'Beverly', category: 'UV400', price: 25000, image: '/images/uv-06.jpg' },
  { id: 'uv-07', name: 'Brooke', category: 'UV400', price: 25000, image: '/images/uv-07.jpg' },
  { id: 'uv-08', name: 'Cádiz', category: 'UV400', price: 25000, image: '/images/uv-08.jpg' },
  { id: 'uv-09', name: 'Cairo', category: 'UV400', price: 25000, image: '/images/uv-09.jpg' },
  { id: 'uv-10', name: 'Camden', category: 'UV400', price: 25000, image: '/images/uv-10.jpg' },
  { id: 'uv-11', name: 'Cozumel Marrón Claro', category: 'UV400', price: 25000, image: '/images/uv-11.jpg' },
  { id: 'uv-12', name: 'Chuck', category: 'UV400', price: 25000, image: '/images/uv-12.jpg' },
  { id: 'uv-13', name: 'Cozumel Amarillo', category: 'UV400', price: 25000, image: '/images/uv-13.jpg' },
  { id: 'uv-14', name: 'Cozumel Azul', category: 'UV400', price: 25000, image: '/images/uv-14.jpg' },
  { id: 'uv-15', name: 'Cozumel Marrón Oscuro', category: 'UV400', price: 25000, image: '/images/uv-15.jpg' },
  { id: 'uv-16', name: 'Cozumel Print', category: 'UV400', price: 25000, image: '/images/uv-16.jpg' },
  { id: 'uv-17', name: 'Dakota', category: 'UV400', price: 25000, image: '/images/uv-17.jpg' },
  { id: 'uv-18', name: 'Ester', category: 'UV400', price: 25000, image: '/images/uv-18.jpg' },
  { id: 'uv-19', name: 'Ezra', category: 'UV400', price: 25000, image: '/images/uv-19.jpg' },
  { id: 'uv-20', name: 'Fionna', category: 'UV400', price: 25000, image: '/images/uv-20.jpg' },
  { id: 'uv-21', name: 'Florence', category: 'UV400', price: 25000, image: '/images/uv-21.jpg' },
  { id: 'uv-22', name: 'Franklin', category: 'UV400', price: 25000, image: '/images/uv-22.jpg' },
  { id: 'uv-23', name: 'Fury', category: 'UV400', price: 25000, image: '/images/uv-23.jpg' },
  { id: 'uv-24', name: 'Gianni Print', category: 'UV400', price: 25000, image: '/images/uv-24.jpg' },
  { id: 'uv-25', name: 'Gianni', category: 'UV400', price: 25000, image: '/images/uv-25.jpg' },
  { id: 'uv-26', name: 'Gigi Blue Light', category: 'Blue Light', price: 25000, image: '/images/uv-26.jpg' },
  { id: 'uv-27', name: 'Giulia', category: 'UV400', price: 25000, image: '/images/uv-27.jpg' },
  { id: 'uv-28', name: 'Giza', category: 'UV400', price: 25000, image: '/images/uv-28.jpg' },
  { id: 'uv-29', name: 'Hadid', category: 'UV400', price: 25000, image: '/images/uv-29.jpg' },
  { id: 'uv-30', name: 'Halo Sport', category: 'Sport', price: 25000, image: '/images/uv-30.jpg' },
  { id: 'uv-31', name: 'Harper', category: 'UV400', price: 25000, image: '/images/uv-31.jpg' },
  { id: 'uv-32', name: 'James', category: 'UV400', price: 25000, image: '/images/uv-32.jpg' },
  { id: 'uv-33', name: 'Juliette', category: 'UV400', price: 25000, image: '/images/uv-33.jpg' },
  { id: 'uv-34', name: 'Justin', category: 'UV400', price: 25000, image: '/images/uv-34.jpg' },
  { id: 'uv-35', name: 'Kim', category: 'UV400', price: 25000, image: '/images/uv-35.jpg' },
  { id: 'uv-36', name: 'Lisboa', category: 'UV400', price: 25000, image: '/images/uv-36.jpg' },
  { id: 'uv-37', name: 'Lucia', category: 'UV400', price: 25000, image: '/images/uv-37.jpg' },
  { id: 'uv-38', name: 'Madison', category: 'UV400', price: 25000, image: '/images/uv-38.jpg' },
  { id: 'uv-39', name: 'Mallorca', category: 'UV400', price: 25000, image: '/images/uv-39.jpg' },
  { id: 'uv-40', name: 'Manhattan', category: 'UV400', price: 25000, image: '/images/uv-40.jpg' },
  { id: 'uv-41', name: 'Max', category: 'UV400', price: 25000, image: '/images/uv-41.jpg' },
  { id: 'uv-42', name: 'Matthew', category: 'UV400', price: 25000, image: '/images/uv-42.jpg' },
  { id: 'uv-43', name: 'Milan', category: 'UV400', price: 25000, image: '/images/uv-43.jpg' },
  { id: 'uv-44', name: 'Noa', category: 'UV400', price: 25000, image: '/images/uv-44.jpg' },
  { id: 'uv-45', name: 'Nolan', category: 'UV400', price: 25000, image: '/images/uv-45.jpg' },
  { id: 'uv-46', name: 'Positano', category: 'UV400', price: 25000, image: '/images/uv-46.jpg' },
  { id: 'uv-47', name: 'Praga', category: 'UV400', price: 25000, image: '/images/uv-47.jpg' },
  { id: 'uv-48', name: 'Rachel', category: 'UV400', price: 25000, image: '/images/uv-48.jpg' },
  { id: 'uv-49', name: 'Río de Janeiro', category: 'UV400', price: 25000, image: '/images/uv-49.jpg' },
  { id: 'uv-50', name: 'Rocky', category: 'UV400', price: 25000, image: '/images/uv-50.jpg' },
  { id: 'uv-51', name: 'Santorini', category: 'UV400', price: 25000, image: '/images/uv-51.jpg' },
  { id: 'uv-52', name: 'Scarlett', category: 'UV400', price: 25000, image: '/images/uv-52.jpg' },
  { id: 'uv-53', name: 'Texas', category: 'UV400', price: 25000, image: '/images/uv-53.jpg' },
  { id: 'uv-54', name: 'Utah', category: 'UV400', price: 25000, image: '/images/uv-54.jpg' },
  { id: 'uv-55', name: 'Wayfarer', category: 'Clásico', price: 25000, image: '/images/uv-55.jpg' },
  { id: 'uv-56', name: 'Zagreb', category: 'UV400', price: 25000, image: '/images/uv-56.jpg' },
  { id: 'uv-57', name: 'Zoey', category: 'UV400', price: 25000, image: '/images/uv-57.jpg' }
];

// --- Persistencia en localStorage ---
function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

// --- Carga de catálogo ---
async function init() {
  try {
    if (CONFIG?.SHEET_CSV_URL && !CONFIG.SHEET_CSV_URL.includes('TU_')) {
      const res = await fetch(CONFIG.SHEET_CSV_URL);
      const csv = await res.text();
      products = parseCSV(csv);
    } else {
      products = DEMO_PRODUCTS;
    }
  } catch {
    products = DEMO_PRODUCTS;
  }

  populateCategories();
  renderCatalog();
  renderCart();
  bindEvents();
}

function parseCSV(text) {
  const lines = text.trim().split('\n').filter(Boolean);
  if (lines.length < 2) return DEMO_PRODUCTS;
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, '').toLowerCase());
  return lines.slice(1).map((line, i) => {
    const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
    const row = {};
    headers.forEach((h, idx) => row[h] = values[idx] || '');
    return {
      id: row.id || `prod-${i}`,
      name: row.nombre || row.name || 'Modelo Punto UV',
      category: row.categoria || row.category || 'General',
      price: Number(String(row.precio || row.price).replace(/[^0-9.-]/g, '')) || 0,
      image: row.imagen || row.image || DEMO_PRODUCTS[0].image,
      description: row.descripcion || row.description || 'Protección UV400. Estuche rígido incluido.'
    };
  });
}

function populateCategories() {
  const select = document.getElementById('categoryFilter');
  const cats = [...new Set(products.map(p => p.category))];
  select.innerHTML = `<option value="todos">Todas las categorías</option>` +
    cats.map(c => `<option value="${c}">${c}</option>`).join('');
}

function renderCatalog() {
  const grid = document.getElementById('catalogGrid');
  const empty = document.getElementById('emptyState');
  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  const cat = document.getElementById('categoryFilter').value;
  const sort = document.getElementById('sortSelect').value;

  let list = products.filter(p => {
    const matchQ = p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    const matchC = cat === 'todos' || p.category === cat;
    return matchQ && matchC;
  });

  if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  if (sort === 'name-asc') list.sort((a, b) => a.name.localeCompare(b.name));

  if (!list.length) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  grid.innerHTML = list.map(p => `
    <article class="card">
      <img class="card__img" src="${p.image}" alt="${p.name}" data-view="${p.id}" loading="lazy" />
      <div class="card__body">
        <span class="card__cat">${p.category}</span>
        <h3 class="card__title" data-view="${p.id}">${p.name}</h3>
        <p class="card__price">${fmt(p.price)}</p>
        <div class="card__actions">
          <button class="btn btn--outline" style="flex:1" data-view="${p.id}">Ver</button>
          <button class="btn btn--primary" style="flex:2" data-add="${p.id}">Agregar</button>
        </div>
      </div>
    </article>
  `).join('');
}

// --- Lógica del Carrito ---
function addToCart(productId) {
  const prod = products.find(p => p.id === productId);
  if (!prod) return;

  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: prod.id, name: prod.name, price: prod.price, image: prod.image, qty: 1 });
  }

  saveCart();
  renderCart();
  showToast(`Agregaste "${prod.name}" al carrito`);
}

function updateQty(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }
  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter(i => i.id !== productId);
  saveCart();
  renderCart();
}

function renderCart() {
  const countEl = document.getElementById('cartCount');
  const itemsEl = document.getElementById('cartItems');
  const emptyEl = document.getElementById('cartEmpty');
  const formEl = document.getElementById('checkoutForm');
  const footerEl = document.getElementById('cartFooter');
  const subtotalEl = document.getElementById('cartSubtotal');
  const transferEl = document.getElementById('cartTransferTotal');

  const totalQty = cart.reduce((acc, i) => acc + i.qty, 0);
  const subtotal = cart.reduce((acc, i) => acc + (i.price * i.qty), 0);
  const transferTotal = Math.round(subtotal * 0.9); // 10% OFF transferencia

  countEl.textContent = totalQty;

  if (!cart.length) {
    itemsEl.innerHTML = '';
    emptyEl.classList.remove('hidden');
    formEl.classList.add('hidden');
    footerEl.classList.add('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  formEl.classList.remove('hidden');
  footerEl.classList.remove('hidden');

  itemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img class="cart-item__img" src="${item.image}" alt="${item.name}" />
      <div>
        <div class="cart-item__title">${item.name}</div>
        <div class="cart-item__price">${fmt(item.price)} c/u</div>
        <div class="qty-control">
          <button class="qty-btn" data-dec="${item.id}" aria-label="Restar">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" data-inc="${item.id}" aria-label="Sumar">+</button>
        </div>
      </div>
      <div style="text-align:right">
        <div style="font-weight:700;font-size:0.9rem;margin-bottom:6px">${fmt(item.price * item.qty)}</div>
        <button class="remove-btn" data-rem="${item.id}">Quitar</button>
      </div>
    </div>
  `).join('');

  subtotalEl.textContent = fmt(subtotal);
  transferEl.textContent = fmt(transferTotal);
}

// --- Modal y Drawer ---
function openModal(productId) {
  const p = products.find(item => item.id === productId);
  if (!p) return;
  document.getElementById('modalBody').innerHTML = `
    <div class="modal__grid">
      <img class="modal__img" src="${p.image}" alt="${p.name}" />
      <div>
        <span class="card__cat">${p.category}</span>
        <h2 style="margin:6px 0 10px">${p.name}</h2>
        <p style="color:#66666E;font-size:0.95rem;margin-bottom:16px">${p.description}</p>
        <p style="font-size:1.5rem;font-weight:800;margin-bottom:18px">${fmt(p.price)}</p>
        <button class="btn btn--primary btn--block" data-add="${p.id}" data-close-after="true">Agregar al carrito</button>
      </div>
    </div>
  `;
  document.getElementById('productModal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('productModal').classList.add('hidden');
}

function openDrawer() {
  document.getElementById('cartOverlay').classList.remove('hidden');
  document.getElementById('cartDrawer').classList.remove('hidden');
}

function closeDrawer() {
  document.getElementById('cartOverlay').classList.add('hidden');
  document.getElementById('cartDrawer').classList.add('hidden');
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.add('hidden'), 2200);
}

// --- Eventos ---
function bindEvents() {
  document.getElementById('searchInput').addEventListener('input', renderCatalog);
  document.getElementById('categoryFilter').addEventListener('change', renderCatalog);
  document.getElementById('sortSelect').addEventListener('change', renderCatalog);

  document.getElementById('cartToggleBtn').addEventListener('click', openDrawer);
  document.getElementById('cartCloseBtn').addEventListener('click', closeDrawer);
  document.getElementById('cartOverlay').addEventListener('click', closeDrawer);

  // Delegación de clics en catálogo, modal y carrito
  document.body.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add]');
    if (addBtn) {
      addToCart(addBtn.dataset.add);
      if (addBtn.dataset.closeAfter) {
        closeModal();
        openDrawer();
      }
      return;
    }

    const viewEl = e.target.closest('[data-view]');
    if (viewEl) return openModal(viewEl.dataset.view);

    if (e.target.closest('[data-close="modal"]')) return closeModal();

    const inc = e.target.closest('[data-inc]');
    if (inc) return updateQty(inc.dataset.inc, 1);

    const dec = e.target.closest('[data-dec]');
    if (dec) return updateQty(dec.dataset.dec, -1);

    const rem = e.target.closest('[data-rem]');
    if (rem) return removeFromCart(rem.dataset.rem);
  });

  // Mostrar u ocultar campo de dirección según tipo de entrega
  document.querySelectorAll('input[name="entrega"]').forEach(radio => {
    radio.addEventListener('change', () => {
      const needsAddress = radio.value !== 'Retiro en Paraná';
      const addrGroup = document.getElementById('addressGroup');
      const addrInput = document.getElementById('custAddress');
      addrGroup.classList.toggle('hidden', !needsAddress);
      addrInput.required = needsAddress;
    });
  });

  // Envío provisional del formulario (en Etapa 3 se conecta con WhatsApp y Mercado Pago)
  document.getElementById('checkoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('custName').value.trim();
    const entrega = document.querySelector('input[name="entrega"]:checked').value;
    showToast(`¡Listo ${name}! Entrega: ${entrega}. En Etapa 3 conectamos WhatsApp y Mercado Pago.`);
  });
}

init();
