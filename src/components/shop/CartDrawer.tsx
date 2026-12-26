import { useEffect, useState } from "react";
import { useCartStore } from "@/store/cartStore";
import { useOrdersStore } from "@/store/ordersStore";
import { useShopUi } from "@/store/shopUiStore";
import { getProduct, unitPrice, optionLabels, lineImage, getVariant, formatPrice, commerce } from "@/lib/commerce";
import { sendOrder, cancelOrder } from "@/lib/orders";
import { contact } from "@/data/site";
import { useScrollLock } from "@/hooks/useScrollLock";

const INK = "#0A0A09";
const PAPER = "#F2EFE6";
const RED = "#FF2B1C";
const LINE = "rgba(242,239,230,.18)";
const MONO = "'IBM Plex Mono',monospace";
const DISPLAY = "'Roboto Condensed Bold',sans-serif";
const TAPE = "polygon(0 6%,10% 0,30% 4%,52% 0,72% 3%,90% 0,100% 5%,99% 50%,100% 96%,82% 100%,60% 96%,38% 100%,18% 97%,0 100%,1% 50%)";

const btn: React.CSSProperties = { minHeight: 44, padding: "0 16px", border: `2px solid ${PAPER}`, fontFamily: MONO, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", width: "100%", cursor: "pointer" };
const btnRed: React.CSSProperties = { ...btn, background: RED, borderColor: RED, color: INK };
const field: React.CSSProperties = { minHeight: 44, padding: "8px 10px", fontSize: 16, background: "#151413", border: `1px solid ${LINE}`, color: PAPER, fontFamily: MONO, borderRadius: 0, width: "100%" };
const lbl: React.CSSProperties = { display: "grid", gap: 4, fontFamily: MONO, fontSize: 13, fontWeight: 600, letterSpacing: ".06em" };

type Step = "cart" | "form" | "done";

/** Cajón lateral del pedido: carrito → datos → número de pedido. */
export default function CartDrawer() {
  const open = useShopUi((s) => s.cartOpen);
  const close = useShopUi((s) => s.closeCart);
  const lastOrder = useShopUi((s) => s.lastOrder);
  const setLastOrder = useShopUi((s) => s.setLastOrder);
  const openMine = useShopUi((s) => s.openMine);
  const { lines, removeItem, clearCart } = useCartStore();
  const { add, markCancelled } = useOrdersStore();

  const [step, setStep] = useState<Step>("cart");
  const [form, setForm] = useState({ name: "", contact: "", delivery: "Retiro en La Plata", address: "", pay: "Transferencia", notes: "" });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useScrollLock(open);
  useEffect(() => {
    if (open) {
      setStep(useShopUi.getState().lastOrder ? "done" : "cart");
      setError("");
    }
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  const rows = lines.flatMap((l) => {
    const p = getProduct(l.productId);
    const price = p ? unitPrice(p, l.sku) : undefined;
    return p && price !== undefined ? [{ line: l, p, price }] : [];
  });
  const total = rows.reduce((n, r) => n + r.price * r.line.quantity, 0);
  const pending = rows.some((r) => r.price === 0);
  const totalText = `${total > 0 ? formatPrice(total) : "A confirmar"}${pending && total > 0 ? " +" : ""}`;

  const send = async () => {
    if (!form.name.trim() || !form.contact.trim()) return setError("Completá tu nombre y tu WhatsApp o Instagram.");
    const envio = form.delivery.startsWith("Envío");
    if (envio && !form.address.trim()) return setError("Escribí la dirección de envío.");
    if (!commerce.orderEndpoint) return setError(`Los pedidos todavía no están conectados a la planilla (falta cargar VITE_ORDER_ENDPOINT, ver docs/shop/LEEME.txt). Mientras tanto escribinos a ${contact.instagramHandle}.`);
    setError("");
    setSending(true);
    const order = {
      name: form.name.trim(),
      contact: form.contact.trim(),
      ent: form.delivery,
      addr: envio ? form.address.trim() : "",
      pay: form.pay,
      obs: form.notes.trim(),
      items: rows.map((r) => {
        const v = getVariant(r.p, r.line.sku);
        return { id: r.p.id, n: r.p.name, c: v?.color ?? "", s: v?.size ?? "", q: r.line.quantity, p: r.price };
      }),
    };
    try {
      const r = await sendOrder(commerce.orderEndpoint, order);
      // El servidor confirmó: recién ahí se vacía el carrito y se guarda la clave del pedido en este dispositivo.
      add({ ...order, code: r.code, token: r.token, at: new Date().toLocaleString("es-AR"), status: "Pendiente" });
      setLastOrder({ code: r.code, name: order.name, contact: order.contact });
      clearCart();
      setStep("done");
    } catch (e) {
      setError(`No se pudo enviar el pedido (${e instanceof Error ? e.message : "error"}). Probá de nuevo o escribinos a ${contact.instagramHandle}.`);
    } finally {
      setSending(false);
    }
  };

  const cancelLast = async () => {
    const o = useOrdersStore.getState().orders.find((x) => x.code === lastOrder?.code);
    if (!o) return;
    setSending(true);
    setError("");
    try {
      await cancelOrder(commerce.orderEndpoint, o.code, o.token);
      markCancelled(o.code);
      setLastOrder({ ...lastOrder!, cancelled: true });
    } catch {
      setError("No se pudo cancelar. Probá desde Mis pedidos o escribinos.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {open && <div aria-hidden onClick={close} style={{ position: "fixed", inset: 0, zIndex: 290, background: "rgba(0,0,0,.6)" }} />}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Carrito"
        aria-hidden={!open}
        // @ts-expect-error inert aún no está en los tipos de React 18
        inert={open ? undefined : ""}
        style={{ position: "fixed", top: 0, right: 0, height: "100dvh", maxHeight: "100%", width: "min(440px,100%)", zIndex: 300, background: `${INK} url(/shop/tex.jpg) center/cover`, color: PAPER, borderLeft: `2px solid ${RED}`, display: "flex", flexDirection: "column", transform: open ? "none" : "translateX(100%)", transition: "transform .2s" }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 16, borderBottom: `1px solid ${LINE}` }}>
          <span style={{ fontFamily: DISPLAY, fontSize: 30, textTransform: "uppercase" }}>Tu pedido</span>
          <button type="button" onClick={close} aria-label="Cerrar carrito" style={{ width: 44, height: 44, fontSize: 18 }}>✕</button>
        </div>

        <div style={{ flex: 1, minHeight: 0, overflow: "auto", padding: 16, display: "grid", gap: 14, alignContent: "start" }}>
          {step === "cart" &&
            (rows.length ? (
              rows.map(({ line, p, price }) => (
                <div key={`${line.productId}-${line.sku}`} style={{ display: "grid", gridTemplateColumns: "64px 1fr auto", gap: 12, alignItems: "center" }}>
                  <img src={lineImage(p, line.sku)} alt="" style={{ width: 64, height: 80, objectFit: "cover" }} />
                  <div style={{ fontFamily: MONO }}>
                    <b style={{ fontFamily: DISPLAY, fontSize: 20, display: "block", textTransform: "uppercase", fontWeight: 400 }}>{p.name}</b>
                    <span style={{ fontSize: 13, opacity: 0.75 }}>{optionLabels(p, line.sku).join(" · ")} · x{line.quantity}</span>
                    <div>{price > 0 ? formatPrice(price * line.quantity) : "A confirmar"}</div>
                  </div>
                  <button type="button" onClick={() => removeItem(line.productId, line.sku)} aria-label={`Quitar ${p.name}`} style={{ width: 44, height: 44, fontSize: 18 }}>✕</button>
                </div>
              ))
            ) : (
              <p style={{ fontFamily: MONO, fontSize: 13, opacity: 0.75 }}>Todavía no sumaste remeras.</p>
            ))}

          {step === "form" && (
            <form onSubmit={(e) => { e.preventDefault(); send(); }} style={{ display: "grid", gap: 12 }}>
                <label style={lbl}>Nombre y apellido<input style={field} autoComplete="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
                <label style={lbl}>WhatsApp o Instagram<input style={field} required placeholder="+54 221… o @usuario" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} /></label>
                <label style={lbl}>Entrega
                  <select style={field} value={form.delivery} onChange={(e) => setForm({ ...form, delivery: e.target.value })}>
                    <option>Retiro en La Plata</option><option>Envío (se cotiza)</option>
                  </select>
                </label>
                {form.delivery.startsWith("Envío") && (
                  <label style={lbl}>Dirección de envío<input style={field} required autoComplete="street-address" placeholder="Calle, número, ciudad, CP" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
                )}
                <label style={lbl}>Pago
                  <select style={field} value={form.pay} onChange={(e) => setForm({ ...form, pay: e.target.value })}>
                    <option>Transferencia</option><option>Mercado Pago</option><option>Efectivo al retirar</option>
                  </select>
                </label>
                <label style={lbl}>Comentario (opcional)<textarea style={field} rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
              </form>
          )}

          {step === "done" && lastOrder && (
            <div style={{ display: "grid", gap: 14, textAlign: "center", padding: "10px 0", fontFamily: MONO }}>
              <span style={{ justifySelf: "center", background: lastOrder.cancelled ? PAPER : RED, color: INK, padding: ".25em .7em .2em", fontFamily: DISPLAY, fontSize: 22, textTransform: "uppercase", clipPath: TAPE, transform: "rotate(-2deg)" }}>
                {lastOrder.cancelled ? "Pedido cancelado" : "Pedido recibido"}
              </span>
              <div style={{ fontFamily: DISPLAY, fontSize: 54, lineHeight: 1, color: lastOrder.cancelled ? PAPER : RED, textDecoration: lastOrder.cancelled ? "line-through" : "none" }}>{lastOrder.code}</div>
              {lastOrder.cancelled ? (
                <p style={{ margin: 0 }}>No se va a producir.</p>
              ) : (
                <>
                  <p style={{ margin: 0 }}>Gracias, {lastOrder.name.split(" ")[0]}. Te escribimos a <b>{lastOrder.contact}</b> para coordinar el pago y la entrega.</p>
                  <p style={{ margin: 0, fontSize: 13, opacity: 0.75 }}>Guardá tu número: desde "Mis pedidos" podés verlo o cancelarlo en este mismo dispositivo.</p>
                </>
              )}
            </div>
          )}
          {error && <p role="alert" style={{ margin: 0, fontFamily: MONO, fontSize: 13, color: RED }}>{error}</p>}
        </div>

        <div style={{ padding: "16px 16px max(16px, env(safe-area-inset-bottom))", borderTop: `1px solid ${LINE}`, display: "grid", gap: 10, flexShrink: 0 }}>
          {step !== "done" && rows.length > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: DISPLAY, fontSize: 26, lineHeight: 1 }}>
              <span>TOTAL</span><span>{totalText}</span>
            </div>
          )}
          {step === "cart" && rows.length > 0 && (
            <>
              {pending && <div style={{ fontFamily: MONO, fontSize: 13, opacity: 0.75 }}>Algunos precios se confirman por privado.</div>}
              <button type="button" style={btnRed} onClick={() => setStep("form")}>Continuar</button>
            </>
          )}
          {step === "form" && (
            <>
              <button type="button" style={btnRed} disabled={sending} onClick={send}>{sending ? "Enviando…" : "Confirmar pedido"}</button>
              <button type="button" style={btn} onClick={() => setStep("cart")}>Volver</button>
            </>
          )}
          {step === "done" && (
            <>
              {!lastOrder?.cancelled && <button type="button" style={btn} disabled={sending} onClick={cancelLast}>{sending ? "Cancelando…" : "Cancelar este pedido"}</button>}
              <button type="button" style={btn} onClick={openMine}>Mis pedidos</button>
              <button type="button" style={btnRed} onClick={close}>Listo</button>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
