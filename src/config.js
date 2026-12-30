export const CONFIG = {
  // Pegá acá las URLs publicadas en CSV de tu planilla de Google (ver Etapa 4)
  SHEET_PRODUCTS_CSV_URL: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQMl_v_szw_69QvG4dLbzRrovMciO6Yj59i9nqHRlrLOt1jX72ySyZqOcqLYE1cSmZIszQ5GpSXwddV/pub?gid=0&single=true&output=csv",
  SHEET_CONFIG_CSV_URL: "",

  // Datos por defecto mientras no conectes la planilla
  whatsapp: "a confirmar",
  alias: "a confirmar",
  titular: "a confirmar",
  descuentoTransferencia: 10,
  instagram: "https://instagram.com/puntouv_",
};

// Sin fotos ajenas ni precios inventados: se reemplazan desde tu Google Sheet
export const FALLBACK_PRODUCTS = [
  {
    id: "modelo-1",
    nombre: "Modelo 1 (a confirmar)",
    categoria: "Clásicos",
    precio: null,
    colores: ["a confirmar"],
    etiqueta: "", // Solo "Nuevo" o "Viral" cuando sea real
    foto_principal: "",
    fotos_extra: [],
    medidas: "a confirmar",
    descripcion: "Protección UV400 y estuche rígido negro con interior rojo incluido.",
  },
  {
    id: "modelo-2",
    nombre: "Modelo 2 (a confirmar)",
    categoria: "Urbanos",
    precio: null,
    colores: ["a confirmar"],
    etiqueta: "",
    foto_principal: "",
    fotos_extra: [],
    medidas: "a confirmar",
    descripcion: "Protección UV400 y estuche rígido negro con interior rojo incluido.",
  },
  {
    id: "modelo-3",
    nombre: "Modelo 3 (a confirmar)",
    categoria: "Retro/Aviador",
    precio: null,
    colores: ["a confirmar"],
    etiqueta: "",
    foto_principal: "",
    fotos_extra: [],
    medidas: "a confirmar",
    descripcion: "Protección UV400 y estuche rígido negro con interior rojo incluido.",
  },
  {
    id: "modelo-4",
    nombre: "Modelo 4 (a confirmar)",
    categoria: "Deportivos",
    precio: null,
    colores: ["a confirmar"],
    etiqueta: "",
    foto_principal: "",
    fotos_extra: [],
    medidas: "a confirmar",
    descripcion: "Protección UV400 y estuche rígido negro con interior rojo incluido.",
  },
];
