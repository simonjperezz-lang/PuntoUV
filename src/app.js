import { CONFIG } from './config.js';

const STORAGE_KEY = 'puntouv_cart_v1';
let products = [];
let cart = loadCart();
const FAV_KEY = 'puntouv_favs_v1';
let favorites = loadFavs();
let onlyFavs = false;

function loadFavs() {
  try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; } catch { return []; }
}
function saveFavs() {
  localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
}
function toggleFav(id) {
  favorites = favorites.includes(id)
    ? favorites.filter(f => f !== id)
    : [...favorites, id];
  saveFavs();
  updateFavBadge();
  renderCatalog();
}
function updateFavBadge() {
  const el = document.getElementById('favCount');
  if (el) el.textContent = favorites.length;
}
const fmt = (n) => new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0
}).format(Number(n) || 0);

// Fallback demo si todavía no está conectada la planilla CSV
const DEMO_PRODUCTS = [
  { id: 'uv-01', name: 'Adam', category: 'UV400', price: 25000, image: '/images/ADAM.webp' },
  { id: 'uv-02', name: 'Arizona', category: 'UV400', price: 25000, image: '/images/ARIZONA.webp' },
  { id: 'uv-03', name: 'Aruba', category: 'UV400', price: 25000, image: '/images/ARUBA.webp' },
  { id: 'uv-04', name: 'Austin', category: 'UV400', price: 25000, image: '/images/AUSTIN.webp' },
  { id: 'uv-05', name: 'Barry', category: 'UV400', price: 25000, image: '/images/BARRY.webp' },
  { id: 'uv-06', name: 'Beverly', category: 'UV400', price: 25000, image: '/images/BEVERLY.webp' },
  { id: 'uv-07', name: 'Brooke', category: 'UV400', price: 25000, image: '/images/BROOKE.webp' },
  { id: 'uv-08', name: 'Cádiz', category: 'Blue Light', price: 25000, image: '/images/CADIZ.webp' },
  { id: 'uv-09', name: 'Cairo', category: 'UV400', price: 25000, image: '/images/CAIRO.webp' },
  { id: 'uv-10', name: 'Camden', category: 'UV400', price: 25000, image: '/images/CAMDEN.webp' },
  { id: 'uv-11', name: 'Cozumel Marrón Claro', category: 'UV400', price: 25000, image: '/images/COZUMEL MARRON CLARO.webp' },
  { id: 'uv-12', name: 'Chuck', category: 'UV400', price: 25000, image: '/images/CHUCK.webp' },
  { id: 'uv-13', name: 'Cozumel Amarillo', category: 'UV400', price: 25000, image: '/images/COZUMEL AMARILLO.webp' },
  { id: 'uv-14', name: 'Cozumel Azul', category: 'UV400', price: 25000, image: '/images/COZUMEL AZUL.webp' },
  { id: 'uv-15', name: 'Cozumel Marrón Oscuro', category: 'UV400', price: 25000, image: '/images/COZUMEL MARRON OSCURO.webp' },
  { id: 'uv-16', name: 'Cozumel Print', category: 'UV400', price: 25000, image: '/images/COZUMEL PRINT.webp' },
  { id: 'uv-17', name: 'Dakota', category: 'UV400', price: 25000, image: '/images/DAKOTA.webp' },
  { id: 'uv-18', name: 'Ester', category: 'UV400', price: 25000, image: '/images/ESTER.webp' },
  { id: 'uv-19', name: 'Ezra', category: 'UV400', price: 25000, image: '/images/EZRA.webp' },
  { id: 'uv-20', name: 'Fionna', category: 'UV400', price: 25000, image: '/images/FIONNA.webp' },
  { id: 'uv-21', name: 'Florence', category: 'UV400', price: 25000, image: '/images/FLORENCE.webp' },
  { id: 'uv-22', name: 'Franklin', category: 'UV400', price: 25000, image: '/images/FRANKLIN.webp' },
  { id: 'uv-23', name: 'Fury', category: 'UV400', price: 25000, image: '/images/FURY.webp' },
  { id: 'uv-24', name: 'Gianni Print', category: 'UV400', price: 25000, image: '/images/GIANNI PRINT.webp' },
  { id: 'uv-25', name: 'Gianni', category: 'UV400', price: 25000, image: '/images/GIANNI.webp' },
  { id: 'uv-26', name: 'Gigi Blue Light', category: 'Blue Light', price: 25000, image: '/images/GIGI-1.webp', images: ['/images/GIGI-1.webp', '/images/GIGI-2.webp'] },
  { id: 'uv-27', name: 'Giulia', category: 'UV400', price: 25000, image: '/images/GIULIA.webp' },
  { id: 'uv-28', name: 'Giza', category: 'UV400', price: 25000, image: '/images/GIZA.webp' },
  { id: 'uv-29', name: 'Hadid', category: 'UV400', price: 25000, image: '/images/HADID.webp' },
  { id: 'uv-30', name: 'Halo Sport', category: 'Sport', price: 25000, image: '/images/HALO SPORT IDEAL PARA RUNNING.webp' },
  { id: 'uv-31', name: 'Harper', category: 'UV400', price: 25000, image: '/images/HARPER.webp' },
  { id: 'uv-32', name: 'James', category: 'UV400', price: 25000, image: '/images/JAMES.webp' },
  { id: 'uv-33', name: 'Juliette', category: 'UV400', price: 25000, image: '/images/JULIETTE.webp' },
  { id: 'uv-34', name: 'Justin', category: 'UV400', price: 25000, image: '/images/JUSTIN.webp' },
  { id: 'uv-35', name: 'Kim', category: 'UV400', price: 25000, image: '/images/KIM.webp' },
  { id: 'uv-36', name: 'Lisboa', category: 'UV400', price: 25000, image: '/images/LISBOA.webp' },
  { id: 'uv-37', name: 'Lucia', category: 'UV400', price: 25000, image: '/images/LUCIA.webp' },
  { id: 'uv-38', name: 'Madison', category: 'UV400', price: 25000, image: '/images/MADISON.webp' },
  { id: 'uv-39', name: 'Mallorca', category: 'UV400', price: 25000, image: '/images/MALLORCA.webp' },
  { id: 'uv-40', name: 'Manhattan', category: 'UV400', price: 25000, image: '/images/MANHATTAN.webp' },
  { id: 'uv-41', name: 'Max', category: 'UV400', price: 25000, image: '/images/MAX.webp' },
  { id: 'uv-42', name: 'Matthew', category: 'UV400', price: 25000, image: '/images/METHEW.webp' },
  { id: 'uv-43', name: 'Milan', category: 'UV400', price: 25000, image: '/images/MILAN.webp' },
  { id: 'uv-44', name: 'Noa', category: 'UV400', price: 25000, image: '/images/NOA.webp' },
  { id: 'uv-45', name: 'Nolan', category: 'UV400', price: 25000, image: '/images/NOLAN.webp' },
  { id: 'uv-46', name: 'Positano', category: 'UV400', price: 25000, image: '/images/POSITANO.webp' },
  { id: 'uv-47', name: 'Praga', category: 'UV400', price: 25000, image: '/images/PRAGA.webp' },
  { id: 'uv-48', name: 'Rachel', category: 'UV400', price: 25000, image: '/images/RACHEL.webp' },
  { id: 'uv-49', name: 'Río de Janeiro', category: 'UV400', price: 25000, image: '/images/RIO DE JANEIRO.webp' },
  { id: 'uv-50', name: 'Rocky', category: 'UV400', price: 25000, image: '/images/ROCKY.webp' },
  { id: 'uv-51', name: 'Santorini', category: 'UV400', price: 25000, image: '/images/SANTORINI.webp' },
  { id: 'uv-52', name: 'Scarlett', category: 'UV400', price: 25000, image: '/images/SCARLETT.webp' },
  { id: 'uv-53', name: 'Texas', category: 'UV400', price: 25000, image: '/images/TEXAS.webp' },
  { id: 'uv-54', name: 'Utah', category: 'UV400', price: 25000, image: '/images/UTAH.webp' },
  { id: 'uv-55', name: 'Wayfarer', category: 'Clásico', price: 25000, image: '/images/WAYFARER.webp' },
  { id: 'uv-56', name: 'Zagreb', category: 'UV400', price: 25000, image: '/images/ZAGREB.webp' },
  { id: 'uv-57', name: 'Zoey', category: 'UV400', price: 25000, image: '/images/ZOEY.webp' }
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
  updateFavBadge();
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
    const matchF = !onlyFavs || favorites.includes(p.id);
    return matchQ && matchC && matchF;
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
  grid.innerHTML = list.map(p => {
    const isFav = favorites.includes(p.id);
    return `
    <article class="card">
      <div class="card__img-wrap">
        <button type="button" class="fav-btn ${isFav ? 'fav-btn--active' : ''}" data-fav="${p.id}" aria-label="Guardar en favoritos">
          ${isFav ? '♥' : '♡'}
        </button>
        <img class="card__img" src="${p.image}" alt="${p.name}" data-view="${p.id}" loading="lazy" />
      </div>
      <div class="card__body">
        <span class="card__cat">${p.category}</span>
        <h3 class="card__title" data-view="${p.id}">${p.name}</h3>
        <p class="card__desc">${p.description || 'Protección UV400 · Estuche rígido incluido'}</p>
        <p class="card__price">${fmt(p.price)}</p>
        <div class="card__actions">
          <button class="btn btn--outline" style="flex:1" data-view="${p.id}">Ver</button>
          <button class="btn btn--primary" style="flex:2" data-add="${p.id}">Agregar</button>
        </div>
      </div>
    </article>`;
  }).join('');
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

  const gallery = Array.isArray(p.images) && p.images.length > 0 ? p.images : [p.image];
  const thumbsHtml = gallery.length > 1
    ? `<div style="display:flex;gap:8px;margin-top:10px;justify-content:center">
        ${gallery.map((src, idx) => `
          <img
            src="${src}"
            alt="${p.name} ${idx + 1}"
            data-thumb="${src}"
            style="width:60px;height:60px;object-fit:cover;border-radius:8px;cursor:pointer;border:2px solid ${idx === 0 ? '#111' : '#e5e5e5'}"
          />
        `).join('')}
      </div>`
    : '';

  document.getElementById('modalBody').innerHTML = `
    <div class="modal__grid">
      <div>
        <img id="modalMainImg" class="modal__img" src="${gallery[0]}" alt="${p.name}" />
        ${thumbsHtml}
      </div>
      <div>
        <span class="card__cat">${p.category}</span>
        <h2 style="margin:6px 0 10px">${p.name}</h2>
        <p style="color:#66666E;font-size:0.95rem;margin-bottom:16px">${p.description || 'Protección UV400. Estuche rígido incluido.'}</p>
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
const favFilterBtn = document.getElementById('favFilterBtn');
  if (favFilterBtn) {
    favFilterBtn.addEventListener('click', () => {
      onlyFavs = !onlyFavs;
      favFilterBtn.classList.toggle('icon-btn--active', onlyFavs);
      renderCatalog();
    });
  }

  document.querySelectorAll('[data-chip]').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('[data-chip]').forEach(c => c.classList.remove('chip--active'));
      chip.classList.add('chip--active');
      document.getElementById('categoryFilter').value = chip.dataset.chip;
      renderCatalog();
    });
  });
  document.getElementById('cartToggleBtn').addEventListener('click', openDrawer);
  document.getElementById('cartCloseBtn').addEventListener('click', closeDrawer);
  document.getElementById('cartOverlay').addEventListener('click', closeDrawer);

  // Delegación de clics en catálogo, modal y carrito
  document.body.addEventListener('click', (e) => {
    const favBtn = e.target.closest('[data-fav]');
    if (favBtn) return toggleFav(favBtn.dataset.fav);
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
const thumb = e.target.closest('[data-thumb]');
    if (thumb) {
      const mainImg = document.getElementById('modalMainImg');
      if (mainImg) mainImg.src = thumb.dataset.thumb;
      thumb.parentElement.querySelectorAll('[data-thumb]').forEach(el => {
        el.style.borderColor = '#e5e5e5';
      });
      thumb.style.borderColor = '#111';
      return;
    }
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

  document.getElementById('checkoutForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!cart.length) return;

  const name = document.getElementById('custName').value.trim();
  const phone = document.getElementById('custPhone').value.trim();
  const entrega = document.querySelector('input[name="entrega"]:checked').value;
  const address = document.getElementById('custAddress').value.trim();
  const notes = document.getElementById('custNotes').value.trim();

  const subtotal = cart.reduce((acc, i) => acc + (i.price * i.qty), 0);
  const transferTotal = Math.round(subtotal * 0.9);
  const itemsText = cart.map(i => `• ${i.qty}x ${i.name} (${fmt(i.price * i.qty)})`).join('\n');

  let msg = `¡Hola Punto UV! Quiero confirmar este pedido:\n\n${itemsText}\n\n`;
  msg += `Subtotal: ${fmt(subtotal)}\n`;
  msg += `Por transferencia (10% OFF): ${fmt(transferTotal)}\n\n`;
  msg += `Entrega: ${entrega}\n`;
  if (address) msg += `Dirección: ${address}\n`;
  msg += `Nombre: ${name}\nWhatsApp: ${phone}\n`;
  if (notes) msg += `Notas: ${notes}\n`;

  const waNumber = (CONFIG?.WHATSAPP || '').replace(/\D/g, '');
  if (!waNumber) {
    showToast('Configurá tu número WHATSAPP en src/config.js');
    return;
  }
  window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`, '_blank');
});
}

init();
