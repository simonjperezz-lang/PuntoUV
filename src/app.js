import { STORE_CONFIG, FALLBACK_PRODUCTS } from "./config.js";

const ars = (n) =>
  new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n);

let products = [...FALLBACK_PRODUCTS];
let config = { ...STORE_CONFIG };
let activeCategory = "Todos";
let searchQuery = "";
let sortMode = "featured";

const gridEl = document.getElementById("product-grid");
const modalEl = document.getElementById("product-modal");
const modalBodyEl = document.getElementById("modal-body");

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
  return lines.slice(1).map((line) => {
    const vals = line.match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g) || [];
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = (vals[i] || "").trim().replace(/^"|"$/g, "");
    });
    return obj;
  });
}

async function loadFromSheets() {
  try {
    if (STORE_CONFIG.SHEET_PRODUCTS_CSV_URL) {
      const res = await fetch(STORE_CONFIG.SHEET_PRODUCTS_CSV_URL);
      const rows = parseCsv(await res.text());
      if (rows.length) {
        products = rows.map((r) => ({
          ...r,
          precio: r.precio ? Number(r.precio) : null,
          colores: r.colores ? r.colores.split(",").map((c) => c.trim()).filter(Boolean) : ["a confirmar"],
          fotos_extra: r.fotos_extra ? r.fotos_extra.split(",").map((s) => s.trim()).filter(Boolean) : [],
        }));
      }
    }
    if (STORE_CONFIG.SHEET_CONFIG_CSV_URL) {
      const res = await fetch(STORE_CONFIG.SHEET_CONFIG_CSV_URL);
      const rows = parseCsv(await res.text());
      rows.forEach((r) => {
        if (r.clave && r.valor) config[r.clave] = r.valor;
      });
    }
  } catch (e) {
    console.warn("No se pudo leer Google Sheets; mostrando datos locales:", e);
  }
  renderCatalog();
}

function getFilteredProducts() {
  let list = products.filter((p) => {
    const matchCat = activeCategory === "Todos" || p.categoria === activeCategory;
    const matchSearch = p.nombre.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });
  if (sortMode === "asc") list.sort((a, b) => (a.precio ?? Infinity) - (b.precio ?? Infinity));
  if (sortMode === "desc") list.sort((a, b) => (b.precio ?? -1) - (a.precio ?? -1));
  return list;
}

function renderCatalog() {
  const list = getFilteredProducts();
  const disc = Number(config.descuentoTransferencia || 10);

  if (!list.length) {
    gridEl.innerHTML = `<p style="grid-column:1/-1;color:#5C5C66;">No se encontraron modelos con ese filtro.</p>`;
    return;
  }

  gridEl.innerHTML = list.map((p) => {
    const hasPrice = typeof p.precio === "number" && p.precio > 0;
    const priceMain = hasPrice ? ars(p.precio) : "Precio a confirmar";
    const priceTransfer = hasPrice
      ? `${ars(Math.round(p.precio * (1 - disc / 100)))} con transferencia (-${disc}%)`
      : `Transferencia (-${disc}%): a confirmar`;
    const tag = p.etiqueta === "Nuevo" || p.etiqueta === "Viral"
      ? `<span class="card-tag">${p.etiqueta}</span>`
      : "";
    const media = p.foto_principal
      ? `<img src="${p.foto_principal}" alt="${p.nombre}" loading="lazy" />`
      : `<div class="media-placeholder">Foto a confirmar</div>`;

    return `
      <article class="product-card" data-id="${p.id}">
        <div class="card-media">${tag}${media}</div>
        <div class="card-body">
          <h3>${p.nombre}</h3>
          <div class="price-main">${priceMain}</div>
          <div class="price-transfer">${priceTransfer}</div>
          <div class="color-dots">Colores: ${p.colores.join(", ")}</div>
          <button type="button" class="btn-dark">Ver modelo</button>
        </div>
      </article>
    `;
  }).join("");
}

function openProductModal(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;

  const photos = [p.foto_principal, ...(p.fotos_extra || [])].filter(Boolean);
  const disc = Number(config.descuentoTransferencia || 10);
  const hasPrice = typeof p.precio === "number" && p.precio > 0;

  modalBodyEl.innerHTML = `
    <div>
      ${photos.length
        ? `<img id="modal-main-img" class="gallery-main" src="${photos[0]}" alt="${p.nombre}" />`
        : `<div class="gallery-main">Fotos a confirmar</div>`}
      ${photos.length > 1
        ? `<div class="gallery-thumbs">${photos.map((src, i) => `<img src="${src}" class="${i === 0 ? "active" : ""}" data-src="${src}" alt="" />`).join("")}</div>`
        : ""}
    </div>
    <div>
      ${p.etiqueta ? `<span class="pill active">${p.etiqueta}</span>` : ""}
      <h2 style="margin-top:8px">${p.nombre}</h2>
      <div class="price-main" style="font-size:20px;margin-top:6px">${hasPrice ? ars(p.precio) : "Precio a confirmar"}</div>
      <div class="price-transfer">${hasPrice ? `${ars(Math.round(p.precio * (1 - disc / 100)))} con transferencia (-${disc}%)` : "Transferencia (-10%): a confirmar"}</div>
      <ul class="spec-list">
        <li>• <strong>Filtro:</strong> UV400</li>
        <li>• <strong>Medidas:</strong> ${p.medidas || "a confirmar"}</li>
        <li>• <strong>Incluye:</strong> Estuche rígido negro con interior rojo</li>
      </ul>
      <div class="color-picker">
        ${p.colores.map((c, i) => `<button type="button" class="color-btn ${i === 0 ? "active" : ""}" data-color="${c}">${c}</button>`).join("")}
      </div>
      <button type="button" id="modal-add-btn" class="btn-primary w-full">Agregar al carrito (se conecta en Etapa 2)</button>
    </div>
  `;

  modalBodyEl.querySelectorAll(".gallery-thumbs img").forEach((img) => {
    img.addEventListener("click", () => {
      document.getElementById("modal-main-img").src = img.dataset.src;
      modalBodyEl.querySelectorAll(".gallery-thumbs img").forEach((x) => x.classList.remove("active"));
      img.classList.add("active");
    });
  });

  modalBodyEl.querySelectorAll(".color-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      modalBodyEl.querySelectorAll(".color-btn").forEach((x) => x.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  modalEl.classList.remove("hidden");
}

gridEl.addEventListener("click", (e) => {
  const card = e.target.closest(".product-card");
  if (card) openProductModal(card.dataset.id);
});
document.getElementById("category-filters").addEventListener("click", (e) => {
  if (!e.target.classList.contains("pill")) return;
  activeCategory = e.target.dataset.cat;
  document.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
  e.target.classList.add("active");
  renderCatalog();
});
document.getElementById("search-input").addEventListener("input", (e) => { searchQuery = e.target.value; renderCatalog(); });
document.getElementById("sort-select").addEventListener("change", (e) => { sortMode = e.target.value; renderCatalog(); });
document.addEventListener("click", (e) => {
  if (e.target.dataset.close) document.getElementById(e.target.dataset.close).classList.add("hidden");
});

loadFromSheets();
