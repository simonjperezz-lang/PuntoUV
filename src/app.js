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

  // Actualizar también el botón de favorito adentro del modal si está abierto
  const isFav = favorites.includes(id);
  document.querySelectorAll(`.modal__fav[data-fav="${id}"]`).forEach(btn => {
    btn.classList.toggle('is-fav', isFav);
    btn.textContent = isFav ? '♥' : '♡';
  });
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
  { id: 'uv-01', name: 'Adam', category: 'Urbano', price: 25000, image: '/images/ADAM.webp', description: 'Marco negro brillante con frente redondeado, detalles metálicos plateados y cristales oscuros degradé UV400. Estuche rígido incluido.' },
  { id: 'uv-02', name: 'Arizona', category: 'Aviador', price: 25000, image: '/images/ARIZONA.webp', description: 'Estilo aviador cuadrado con doble puente en negro brillante y cristales amarillos UV400. Estuche rígido incluido.' },
  { id: 'uv-03', name: 'Aruba', category: 'Aviador', price: 25000, image: '/images/ARUBA.webp', description: 'Marco carey con doble puente geométrico, detalles plateados en las bisagras y cristales azules UV400. Estuche rígido incluido.' },
  { id: 'uv-04', name: 'Austin', category: 'Urbano', price: 25000, image: '/images/AUSTIN.webp', description: 'Silueta cuadrada clásica en negro con micro-remaches plateados en el frente y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-05', name: 'Barry', category: 'Urbano', price: 25000, image: '/images/BARRY.webp', description: 'Diseño geométrico de línea superior recta (flat top) en negro con cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-06', name: 'Beverly', category: 'Retro', price: 25000, image: '/images/BEVERLY.webp', description: 'Marco ovalado en azul translúcido de estética retro y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-07', name: 'Brooke', category: 'Cat Eye', price: 25000, image: '/images/BROOKE.webp', description: 'Silueta cat-eye suave en negro con detalle dorado en la patilla y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-08', name: 'Cádiz', category: 'Luz Azul', price: 25000, image: '/images/CADIZ.webp', description: 'Armazón ovalado negro con bisagra dorada y cristales transparentes que bloquean 100% la luz azul (pantallas). Estuche rígido incluido.' },
  { id: 'uv-09', name: 'Cairo', category: 'Geométrico', price: 25000, image: '/images/CAIRO.webp', description: 'Marco negro facetado con volumen, tres puntos dorados en la patilla y cristales oscuros degradé UV400. Estuche rígido incluido.' },
  { id: 'uv-10', name: 'Camden', category: 'Aviador', price: 25000, image: '/images/CAMDEN.webp', description: 'Aviador retro de doble puente en negro con cristales levemente tintados en tono crema/ámbar suave UV400. Estuche rígido incluido.' },
  { id: 'uv-11', name: 'Cozumel Marrón Claro', category: 'Aviador', price: 25000, image: '/images/COZUMEL MARRON CLARO.webp', description: 'Aviador cuadrado de doble puente en negro brillante con cristales en tono marrón claro/champagne UV400. Estuche rígido incluido.' },
  { id: 'uv-12', name: 'Chuck', category: 'Urbano', price: 25000, image: '/images/CHUCK.webp', description: 'Silueta cuadrada de frente recto (flat top) en negro mate con cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-13', name: 'Cozumel Amarillo', category: 'Aviador', price: 25000, image: '/images/COZUMEL AMARILLO.webp', description: 'Aviador cuadrado de doble puente en negro brillante con cristales amarillos UV400. Estuche rígido incluido.' },
  { id: 'uv-14', name: 'Cozumel Azul', category: 'Aviador', price: 25000, image: '/images/COZUMEL AZUL.webp', description: 'Aviador cuadrado de doble puente en negro brillante con cristales celeste/azul claro UV400. Estuche rígido incluido.' },
  { id: 'uv-15', name: 'Cozumel Marrón Oscuro', category: 'Aviador', price: 25000, image: '/images/COZUMEL MARRON OSCURO.webp', description: 'Aviador cuadrado de doble puente en negro brillante con cristales marrón oscuro UV400. Estuche rígido incluido.' },
  { id: 'uv-16', name: 'Cozumel Print', category: 'Aviador', price: 25000, image: '/images/COZUMEL PRINT.webp', description: 'Aviador cuadrado de doble puente en carey (animal print) con cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-17', name: 'Dakota', category: 'Geométrico', price: 25000, image: '/images/DAKOTA.webp', description: 'Frente octogonal en negro con patillas metálicas doradas finas y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-18', name: 'Ester', category: 'Urbano', price: 25000, image: '/images/ESTER.webp', description: 'Marco cuadrado grueso en negro brillante de estilo bold con cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-19', name: 'Ezra', category: 'Retro', price: 25000, image: '/images/EZRA.webp', description: 'Diseño rectangular semi al aire (medio marco) en carey con cristales ámbar/marrón UV400. Estuche rígido incluido.' },
  { id: 'uv-20', name: 'Fionna', category: 'Retro', price: 25000, image: '/images/FIONNA.webp', description: 'Silueta rectangular delgada en negro brillante con detalle metálico dorado en la patilla y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-21', name: 'Florence', category: 'Aviador', price: 25000, image: '/images/FLORENCE.webp', description: 'Aviador oversize con doble puente en blanco y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-22', name: 'Franklin', category: 'Retro', price: 25000, image: '/images/FRANKLIN.webp', description: 'Estilo clubmaster en negro con puente y borde inferior metálico plateado, y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-23', name: 'Fury', category: 'Retro', price: 25000, image: '/images/FURY.webp', description: 'Diseño rectangular angosto en carey/animal print con cristales marrones UV400. Estuche rígido incluido.' },
  { id: 'uv-24', name: 'Gianni Print', category: 'Urbano', price: 25000, image: '/images/GIANNI PRINT.webp', description: 'Marco cuadrado de patilla ancha en print rojo y negro con detalle en relieve y cristales marrones UV400. Estuche rígido incluido.' },
  { id: 'uv-25', name: 'Gianni', category: 'Urbano', price: 25000, image: '/images/GIANNI.webp', description: 'Marco cuadrado grueso en negro de estilo bold con cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-26', name: 'Gigi Blue Light', category: 'Luz Azul', price: 25000, image: '/images/GIGI-1.webp', images: ['/images/GIGI-1.webp', '/images/GIGI-2.webp'], description: 'Armazón ovalado en carey oscuro con cristales transparentes que bloquean la luz azul de las pantallas. Estuche rígido incluido.' },
  { id: 'uv-27', name: 'Giulia', category: 'Aviador', price: 25000, image: '/images/GIULIA.webp', description: 'Aviador de línea superior recta en print rojo y negro con cristales marrones UV400. Estuche rígido incluido.' },
  { id: 'uv-28', name: 'Giza', category: 'Geométrico', price: 25000, image: '/images/GIZA.webp', description: 'Marco cuadrado/geométrico en negro con micro-detalles dorados en el frente y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-29', name: 'Hadid', category: 'Retro', price: 25000, image: '/images/HADID.webp', description: 'Silueta cat-eye angosta en amarillo mostaza con patillas doradas/negras y cristales marrones UV400. Estuche rígido incluido.' },
  { id: 'uv-30', name: 'Halo Sport', category: 'Deportivo', price: 25000, image: '/images/HALO SPORT IDEAL PARA RUNNING.webp', description: 'Diseño deportivo envolvente en negro con lente espejado azul tornasolado UV400. Ideal para running y actividades al aire libre. Estuche rígido incluido.' },
  { id: 'uv-31', name: 'Harper', category: 'Urbano', price: 25000, image: '/images/HARPER.webp', description: 'Marco cuadrado negro con líneas doradas en las patillas y remaches en el frente, cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-32', name: 'James', category: 'Urbano', price: 25000, image: '/images/JAMES.webp', description: 'Silueta cuadrada clásica en negro total con cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-33', name: 'Juliette', category: 'Cat Eye', price: 25000, image: '/images/JULIETTE.webp', description: 'Cat-eye marcado y estilizado en negro brillante con cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-34', name: 'Justin', category: 'Retro', price: 25000, image: '/images/JUSTIN.webp', description: 'Marco metálico dorado fino de forma geométrica hexagonal con plaquetas nasales y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-35', name: 'Kim', category: 'Retro', price: 25000, image: '/images/KIM.webp', description: 'Armazón metálico negro redondeado con patillas anchas, plaquetas nasales y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-36', name: 'Lisboa', category: 'Retro', price: 25000, image: '/images/LISBOA.webp', description: 'Marco redondeado en negro brillante con puente ojo de cerradura y remaches plateados, cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-37', name: 'Lucia', category: 'Cat Eye', price: 25000, image: '/images/LUCIA.webp', description: 'Silueta cat-eye compacta y afilada en negro con cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-38', name: 'Madison', category: 'Retro', price: 25000, image: '/images/MADISON.webp', description: 'Marco ovalado en carey con detalles dorados esculpidos en las bisagras, patillas metálicas doradas y cristales azules UV400. Estuche rígido incluido.' },
  { id: 'uv-39', name: 'Mallorca', category: 'Retro', price: 25000, image: '/images/MALLORCA.webp', description: 'Diseño redondeado en negro mate con detalle de rombo plateado en el frente y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-40', name: 'Manhattan', category: 'Urbano', price: 25000, image: '/images/MANHATTAN.webp', description: 'Marco cuadrado negro con patillas texturadas en relieve, doble detalle dorado y cristales oscuros degradé UV400. Estuche rígido incluido.' },
  { id: 'uv-41', name: 'Max', category: 'Urbano', price: 25000, image: '/images/MAX.webp', description: 'Silueta cuadrada envolvente y liviana en negro brillante con cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-42', name: 'Matthew', category: 'Urbano', price: 25000, image: '/images/METHEW.webp', description: 'Marco cuadrado clásico de trazo medio en negro con cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-43', name: 'Milan', category: 'Retro', price: 25000, image: '/images/MILAN.webp', description: 'Frente redondeado en amarillo neón translúcido combinado con patillas carey y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-44', name: 'Noa', category: 'Luz Azul', price: 25000, image: '/images/NOA.webp', description: 'Armazón ovalado fino en negro con cristales transparentes que bloquean la luz azul de las pantallas. Estuche rígido incluido.' },
  { id: 'uv-45', name: 'Nolan', category: 'Urbano', price: 25000, image: '/images/NOLAN.webp', description: 'Diseño escudo/cuadrado oversize en negro con frente continuo y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-46', name: 'Positano', category: 'Cat Eye', price: 25000, image: '/images/POSITANO.webp', description: 'Silueta cat-eye suave en negro brillante con detalles dorados en frente y patillas, cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-47', name: 'Praga', category: 'Geométrico', price: 25000, image: '/images/PRAGA.webp', description: 'Marco rectangular facetado en celeste pastel con patillas geométricas y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-48', name: 'Rachel', category: 'Retro', price: 25000, image: '/images/RACHEL.webp', description: 'Diseño ovalado en negro brillante con detalle metálico plateado en la patilla y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-49', name: 'Río de Janeiro', category: 'Urbano', price: 25000, image: '/images/RIO DE JANEIRO.webp', description: 'Marco cuadrado grueso de estética bold en negro brillante con cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-50', name: 'Rocky', category: 'Urbano', price: 25000, image: '/images/ROCKY.webp', description: 'Silueta cuadrada estilo clásico en negro mate con doble remache metálico plateado en el frente y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-51', name: 'Santorini', category: 'Geométrico', price: 25000, image: '/images/SANTORINI.webp', description: 'Diseño semi al aire de corte cuadrado en negro con puente y bisagras doradas texturadas y cristales ámbar degradé UV400. Estuche rígido incluido.' },
  { id: 'uv-52', name: 'Scarlett', category: 'Cat Eye', price: 25000, image: '/images/SCARLETT.webp', description: 'Cat-eye elegante y estilizado en negro brillante con detalle dorado en la patilla y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-53', name: 'Texas', category: 'Aviador', price: 25000, image: '/images/TEXAS.webp', description: 'Aviador cuadrado de doble puente en verde lima translúcido con cristales marrones UV400. Estuche rígido incluido.' },
  { id: 'uv-54', name: 'Utah', category: 'Urbano', price: 25000, image: '/images/UTAH.webp', description: 'Frente redondeado de línea superior recta en negro brillante con puente metálico dorado y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-55', name: 'Wayfarer', category: 'Urbano', price: 25000, image: '/images/WAYFARER.webp', description: 'El clásico atemporal en negro brillante con remaches plateados y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-56', name: 'Zagreb', category: 'Urbano', price: 25000, image: '/images/ZAGREB.webp', description: 'Marco cuadrado geométrico en negro mate con detalle dorado vertical en el frente y cristales oscuros UV400. Estuche rígido incluido.' },
  { id: 'uv-57', name: 'Zoey', category: 'Retro', price: 25000, image: '/images/ZOEY.webp', description: 'Silueta ovalada fina estilo años 90 en negro brillante con tres micro-puntos dorados en el frente y cristales oscuros UV400. Estuche rígido incluido.' }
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
    if (CONFIG?.SHEET_PRODUCTS_CSV_URL && !CONFIG.SHEET_PRODUCTS_CSV_URL.includes('TU_')) {
      const sep = CONFIG.SHEET_PRODUCTS_CSV_URL.includes('?') ? '&' : '?';
      const res = await fetch(`${CONFIG.SHEET_PRODUCTS_CSV_URL}${sep}t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('Error al leer la planilla');
      const csv = await res.text();
      products = parseCSV(csv);
    } else {
      products = DEMO_PRODUCTS;
    }
  } catch (err) {
    console.warn('No se pudo cargar Google Sheets; usando catálogo local.', err);
    products = DEMO_PRODUCTS;
  }

  populateCategories();
  renderCatalog();
  renderCart();
  updateFavBadge();
  bindEvents();
}

function parseCSVRows(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cell.trim());
        cell = '';
      } else if (ch === '\n' || (ch === '\r' && next === '\n')) {
        row.push(cell.trim());
        if (row.some(v => v !== '')) rows.push(row);
        row = [];
        cell = '';
        if (ch === '\r') i++;
      } else if (ch !== '\r') {
        cell += ch;
      }
    }
  }
  if (cell !== '' || row.length) {
    row.push(cell.trim());
    if (row.some(v => v !== '')) rows.push(row);
  }
  return rows;
}

function parseCSV(text) {
  const rows = parseCSVRows(text);
  if (rows.length < 2) return DEMO_PRODUCTS;

  const headers = rows[0].map(h => h.toLowerCase().trim());
  const byId = new Map(DEMO_PRODUCTS.map(p => [p.id, p]));

  return rows.slice(1).map((values, i) => {
    const row = {};
    headers.forEach((h, idx) => row[h] = (values[idx] || '').trim());

    const id = row.id || `prod-${i}`;
    const base = byId.get(id);

    const rawPrice = String(row.precio || row.price || '').replace(/,\d{1,2}$/, '').replace(/[^\d]/g, '');
    const parsedPrice = Number(rawPrice);
    const price = parsedPrice > 0 ? parsedPrice : (base ? base.price : 0);

    const sheetImg = row.imagen || row.image || '';
    const image = sheetImg || (base ? base.image : DEMO_PRODUCTS[0].image);
    const images = !sheetImg && base?.images ? base.images : undefined;

    return {
      id,
      name: row.nombre || row.name || base?.name || 'Modelo Punto UV',
      category: row.categoria || row.category || base?.category || 'General',
      price,
      image,
      ...(images ? { images } : {}),
      description: row.descripcion || row.description || base?.description || 'Protección UV400. Estuche rígido incluido.'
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
        <button type="button" class="card__overlay-btn" data-view="${p.id}">Ver detalle</button>
      </div>
      <div class="card__body">
        <span class="card__cat">${p.category}</span>
        <h3 class="card__title" data-view="${p.id}">${p.name}</h3>
        <p class="card__desc">${p.description || 'Protección UV400 · Estuche rígido incluido'}</p>
        <p class="card__price">${fmt(p.price)}</p>
        <div class="card__actions">
  <button class="btn btn--primary" style="width:100%" data-add="${p.id}">Agregar</button>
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
  const isFav = favorites.includes(p.id);

  const thumbsHtml = gallery.length > 1
    ? `<div class="modal__thumbs">
        ${gallery.map((src, idx) => `
          <img
            src="${src}"
            alt="${p.name} vista ${idx + 1}"
            class="modal__thumb"
            data-thumb="${src}"
            style="border-color:${idx === 0 ? '#111' : '#e5e5e5'}"
          />
        `).join('')}
      </div>`
    : '';

  document.getElementById('modalBody').innerHTML = `
    <div class="modal__grid">
      <div class="modal__media-col">
        <span class="modal__badge">UV400 + Estuche</span>
        <div class="modal__media">
          <img id="modalMainImg" src="${gallery[0]}" alt="${p.name}" />
        </div>
        ${thumbsHtml}
      </div>
      <div class="modal__info-col">
        <span class="modal__cat">${p.category}</span>
        <h3 class="modal__title">${p.name}</h3>
        <p class="modal__price">${fmt(p.price)}</p>
        <p class="modal__desc">${(p.description || 'Protección UV400 real.').replace(/\s*Estuche rígido incluido\.?/gi, '')}</p>
        <div class="modal__specs">
         <div class="modal__spec">
  <span class="modal__spec-icon">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z"></path><path d="M9 12l2 2 4-4"></path></svg>
  </span>
  <div>
    <strong>Filtro UV400 real</strong>
    <span>Protección solar real para tus ojos.</span>
  </div>
</div>
          <div class="modal__spec">
            <span class="modal__spec-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="10" rx="5"></rect><line x1="2.3" y1="12" x2="21.7" y2="12"></line><circle cx="12" cy="12" r="1"></circle></svg>
            </span>
            <div>
              <strong>Incluye estuche rígido</strong>
              <span>Estuche rígido incluido en cada par.</span>
            </div>
          </div>
        </div>

        <div class="modal__actions">
          <button type="button" class="modal__fav ${isFav ? 'is-fav' : ''}" data-fav="${p.id}" aria-label="Guardar en favoritos">${isFav ? '♥' : '♡'}</button>
          <button type="button" class="btn btn--primary modal__cta" data-add="${p.id}" data-close-after="true">Agregar al carrito</button>
        </div>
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
// Efecto 3D en la gafa de la portada al pasar el cursor
  const heroCard = document.getElementById('heroTiltCard');
  if (heroCard) {
    heroCard.addEventListener('mousemove', (e) => {
      const rect = heroCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      heroCard.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 12}deg)`;
    });
    heroCard.addEventListener('mouseleave', () => {
      heroCard.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  }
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

    if (e.target.closest('[data-close="modal"]') || e.target.id === 'productModal') return closeModal();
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
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

init();
