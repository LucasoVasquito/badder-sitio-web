// Pedidos vía Google Apps Script (ver docs/shop/LEEME.txt). El script solo puede AGREGAR pedidos y cancelar el propio
// con su clave secreta: no devuelve ni lista nada. La URL (/exec) es pública; no hay credenciales en el sitio.

export interface OrderItem {
  /** id del producto */
  id: number;
  /** nombre */
  n: string;
  /** color */
  c: string;
  /** talle */
  s: string;
  /** cantidad */
  q: number;
  /** precio unitario (0 = a confirmar) */
  p: number;
}

export interface OrderPayload {
  name: string;
  contact: string;
  ent: string;
  /** dirección (solo si hay envío) */
  addr: string;
  pay: string;
  obs: string;
  items: OrderItem[];
}

/**
 * Apps Script no responde al preflight CORS: el cuerpo viaja como texto plano (request "simple")
 * y el script lo parsea con JSON.parse. Por eso NO se manda Content-Type: application/json.
 */
async function call<T extends { ok: boolean; error?: string }>(endpoint: string, body: unknown, timeoutMs = 20000): Promise<T> {
  if (!endpoint) throw new Error("El envío no está configurado.");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(endpoint, { method: "POST", body: JSON.stringify(body), signal: ctrl.signal });
    const data = (await res.json()) as T;
    if (!data.ok) throw new Error(data.error || "El servidor rechazó el pedido.");
    return data;
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw new Error("El servidor tardó demasiado en responder.");
    throw e instanceof Error ? e : new Error("No se pudo conectar con el servidor.");
  } finally {
    clearTimeout(timer);
  }
}

export const sendOrder = (endpoint: string, order: OrderPayload) => call<{ ok: true; code: string; token: string }>(endpoint, order);

export const cancelOrder = (endpoint: string, code: string, token: string) =>
  call<{ ok: true }>(endpoint, { action: "cancel", code, token });
