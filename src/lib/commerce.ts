import { products, type PrintFrame, type PrintSize, type Product, type ProductVariant } from "@/data/products";

// Configuración de compras. Todo queda deshabilitado hasta que exista un receptor real de pedidos.
// Ver CONTENIDO.md → "Activar compras online".
// URL pública de la app web de Apps Script (/exec): solo puede AGREGAR pedidos y cancelar el propio, no lee nada.
// VITE_ORDER_ENDPOINT la reemplaza si está definida (ej. otra planilla en desarrollo).
const DEFAULT_ORDER_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbxDd7wusFzkk03ivAHU8V3DA_8-ErXazIMcOvx0XayweMrDL04j17u53mg4j-aaIBIj/exec";
const orderEndpoint = (import.meta.env.VITE_ORDER_ENDPOINT as string | undefined)?.trim() || DEFAULT_ORDER_ENDPOINT;

export const commerce = {
  /** El checkout se habilita cuando hay un endpoint (URL /exec de Apps Script). VITE_CHECKOUT_ENABLED=false lo apaga a propósito. */
  checkoutEnabled: import.meta.env.VITE_CHECKOUT_ENABLED !== "false" && orderEndpoint.length > 0,
  orderEndpoint,
  shipping: [
    { title: "Retiro", text: "Retiro en La Plata, a coordinar." },
    { title: "Envío", text: "El envío y su costo se coordinan por privado al confirmar el pedido." },
  ],
};

export const formatPrice = (n: number) => (n > 0 ? `${n.toLocaleString("es-AR")}` : "A confirmar");

/** Texto de precio de un producto: "$30.000" o "A confirmar". */
export const priceLabel = (p: Product) => (p.price && p.price > 0 ? formatPrice(p.price) : "A confirmar");

/** Foto de portada del color de una variante (o la primera del producto). */
export const lineImage = (product: Product, sku?: string): string => {
  const color = getVariant(product, sku)?.color;
  return product.colorways?.find((c) => c.name === color)?.images[0] ?? product.images[0];
};

export const getProduct = (id: number) => products.find((p) => p.id === id);

export const publicProducts = () => products.filter((p) => p.listed);

export const getVariant = (product: Product, sku?: string): ProductVariant | undefined =>
  sku ? product.variants?.find((v) => v.sku === sku) : undefined;

/** Cuadros: la medida y el marco elegidos viajan en el sku de la línea del carrito: "PRINT|A3|negro". */
export const printSku = (size: PrintSize, frame: PrintFrame) => `PRINT|${size}|${frame}`;

export const getPrintOption = (product: Product, sku?: string): { size: PrintSize; frame: PrintFrame } | undefined => {
  if (product.format !== "print" || !sku?.startsWith("PRINT|")) return undefined;
  const [, size, frame] = sku.split("|") as [string, PrintSize, PrintFrame];
  if (!(product.sizes ?? ["A3"]).includes(size) || !(product.frames ?? ["negro"]).includes(frame)) return undefined;
  return { size, frame };
};

/** Precio unitario de una línea: en cuadros, el de la medida elegida; en el resto, el del producto. */
export const unitPrice = (product: Product, sku?: string): number | undefined => {
  const o = getPrintOption(product, sku);
  return (o && product.sizePrices?.[o.size]) || product.price || (product.priceTbc ? 0 : undefined);
};

/** Detalle legible de la opción elegida: ["Talle L", "Negro"] o ["Medida A3", "Marco negro"]. */
export const optionLabels = (product: Product, sku?: string): string[] => {
  const o = getPrintOption(product, sku);
  if (o) return [`Medida ${o.size}`, o.frame === "sin marco" ? "Sin marco" : `Marco ${o.frame}`];
  const v = getVariant(product, sku);
  return v ? ([v.size && `Talle ${v.size}`, v.color].filter(Boolean) as string[]) : [];
};

/** Productos `onDemand` (a pedido): no llevan stock; esto es solo el tope de unidades por pedido. */
export const ON_DEMAND_MAX = 10;

/** Stock disponible para el producto (o la variante elegida). */
export const availableStock = (product: Product, sku?: string) => {
  if (product.onDemand) return product.variants?.length && !getVariant(product, sku) ? 0 : ON_DEMAND_MAX;
  if (product.variants?.length) return getVariant(product, sku)?.stock ?? 0;
  return product.stock ?? 0;
};

/** ¿Se puede vender este producto en general? (sin mirar la variante) */
export const isForSale = (product: Product) =>
  product.verified &&
  product.status === "AVAILABLE" &&
  ((typeof product.price === "number" && product.price > 0) || !!product.priceTbc) &&
  (product.onDemand ||
    (product.variants?.length ? product.variants.some((v) => (v.stock ?? 0) > 0) : (product.stock ?? 0) > 0));

/** ¿Se puede agregar esta combinación producto/variante al carrito? */
export const canPurchase = (product: Product, sku?: string) => {
  if (!isForSale(product)) return false;
  if (product.variants?.length && !getVariant(product, sku)) return false;
  // Cuadros: sin medida/marco válidos no se sabe qué cobrar.
  if (product.format === "print" && !(getPrintOption(product, sku) && (unitPrice(product, sku) ?? 0) > 0)) return false;
  return availableStock(product, sku) > 0;
};

export const statusLabel: Record<Product["status"], string> = {
  AVAILABLE: "Disponible",
  "COMING SOON": "Próximamente",
  "SOLD OUT": "Agotado",
  ARCHIVE: "Archivo",
};

/** Estado que se muestra al público (un AVAILABLE sin verificar no se presenta como disponible). */
export const displayStatus = (product: Product) => {
  if (product.status === "AVAILABLE" && !isForSale(product)) return "A confirmar";
  if (product.priceTbc && !product.price) return "Precio a confirmar";
  return statusLabel[product.status];
};
