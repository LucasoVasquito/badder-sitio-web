import { useRef, useState } from "react";
import { useCartStore } from "@/store/cartStore";
import { useShopUi } from "@/store/shopUiStore";
import { getProduct, isForSale, priceLabel } from "@/lib/commerce";
import { SIZE_CHART } from "@/data/products";
import Modal from "./Modal";

const INK = "#0A0A09";
const PAPER = "#F2EFE6";
const RED = "#FF2B1C";
const LINE = "rgba(242,239,230,.18)";
const MONO = "'IBM Plex Mono',monospace";
const DISPLAY = "'Roboto Condensed Bold',sans-serif";
const TAPE = "polygon(0 6%,10% 0,30% 4%,52% 0,72% 3%,90% 0,100% 5%,99% 50%,100% 96%,82% 100%,60% 96%,38% 100%,18% 97%,0 100%,1% 50%)";

const lab: React.CSSProperties = { fontFamily: MONO, fontSize: 13, fontWeight: 600, letterSpacing: ".12em", marginBottom: 6, opacity: 0.8, textTransform: "uppercase" };
const opt = (on: boolean, off = false): React.CSSProperties => ({
  minHeight: 44, minWidth: 56, padding: "0 12px", border: `2px solid ${on ? RED : LINE}`, background: on ? RED : "transparent", color: on ? INK : PAPER,
  fontFamily: MONO, fontWeight: 600, cursor: off ? "not-allowed" : "pointer", opacity: off ? 0.35 : 1, textDecoration: off ? "line-through" : "none",
});

function Sheet({ id }: { id: number }) {
  const p = getProduct(id)!;
  const close = useShopUi((s) => s.closeProduct);
  const openCart = useShopUi((s) => s.openCart);
  const addItem = useCartStore((s) => s.addItem);
  const [ci, setCi] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const gal = useRef<HTMLDivElement>(null);

  const ways = p.colorways ?? [];
  const way = ways[ci];
  const imgs = way?.images ?? p.images;
  const forSale = isForSale(p);
  const sku = size ? p.variants?.find((v) => v.color === way?.name && v.size === size)?.sku : undefined;

  const add = () => {
    if (!sku) return;
    const r = addItem(p.id, sku, qty);
    if (!r.ok) return setError(r.reason ?? "No se pudo agregar.");
    openCart();
  };

  return (
    <div className="grid md:grid-cols-[1.1fr_1fr]">
      <div>
        <div ref={gal} key={ci} style={{ display: "flex", overflowX: "auto", scrollSnapType: "x mandatory", background: "#111" }}>
          {imgs.map((src, i) => (
            <img key={src} src={src} alt={`${p.name}, foto ${i + 1}`} style={{ flex: "0 0 100%", width: "100%", aspectRatio: "4/5", objectFit: "cover", scrollSnapAlign: "start" }} />
          ))}
        </div>
        {imgs.length > 1 && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8 }}>
            <button type="button" aria-label="Foto anterior" onClick={() => gal.current?.scrollBy({ left: -gal.current.clientWidth, behavior: "smooth" })} style={{ width: 44, height: 44, border: `1px solid ${LINE}`, fontSize: 20 }}>←</button>
            <span style={{ fontFamily: MONO, fontSize: 13, opacity: 0.75 }}>{imgs.length} fotos</span>
            <button type="button" aria-label="Foto siguiente" onClick={() => gal.current?.scrollBy({ left: gal.current.clientWidth, behavior: "smooth" })} style={{ width: 44, height: 44, border: `1px solid ${LINE}`, fontSize: 20 }}>→</button>
          </div>
        )}
      </div>

      <div style={{ padding: 22, display: "grid", gap: 16, alignContent: "start" }}>
        <div>
          <span style={{ display: "inline-block", background: RED, color: INK, padding: ".25em .7em .2em", fontFamily: DISPLAY, fontSize: 18, textTransform: "uppercase", clipPath: TAPE, transform: "rotate(-2deg)" }}>{p.fit ?? "Season '26"}</span>
          <h2 style={{ margin: "8px 0 0", fontFamily: DISPLAY, fontSize: 44, lineHeight: 1, textTransform: "uppercase" }}>{p.name}</h2>
          <div style={{ fontFamily: DISPLAY, fontSize: 26, color: RED }}>{forSale ? priceLabel(p) : "Archivo"}</div>
        </div>

        {forSale && (
          <>
            {ways.length > 1 ? (
              <div>
                <div style={lab}>Color</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {ways.map((w, i) => (
                    <button key={w.name} type="button" aria-pressed={i === ci} onClick={() => { setCi(i); setError(""); }} style={{ ...opt(i === ci), display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <span aria-hidden style={{ width: 14, height: 14, background: w.hex, border: `2px solid ${i === ci ? INK : PAPER}` }} />
                      {w.name}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ fontFamily: MONO, fontSize: 13, opacity: 0.75 }}>{way?.name}</div>
            )}

            <div>
              <div style={lab}>Talle</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {Object.keys(SIZE_CHART).map((t) => (
                  <button key={t} type="button" aria-pressed={t === size} onClick={() => { setSize(t); setError(""); }} style={opt(t === size)}>{t}</button>
                ))}
              </div>
            </div>

            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: MONO, fontSize: 14, textAlign: "center" }}>
              <caption style={{ position: "absolute", left: -9999 }}>Guía de talles</caption>
              <thead><tr>{["Talle", "Largo", "Ancho"].map((h) => <th key={h} style={{ padding: 6, borderBottom: `1px solid ${LINE}` }}>{h}</th>)}</tr></thead>
              <tbody>
                {Object.entries(SIZE_CHART).map(([t, m]) => (
                  <tr key={t} style={t === size ? { color: RED, fontWeight: 600 } : undefined}>
                    <td style={{ padding: 6, borderBottom: `1px solid ${LINE}` }}>{t}</td>
                    <td style={{ padding: 6, borderBottom: `1px solid ${LINE}` }}>{m.largo}</td>
                    <td style={{ padding: 6, borderBottom: `1px solid ${LINE}` }}>{m.ancho}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ fontFamily: MONO, fontSize: 13, opacity: 0.75, marginTop: -8 }}>Medidas en cm, tomadas en plano.</div>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ ...lab, margin: 0 }}>Cantidad</span>
              <button type="button" aria-label="Menos" onClick={() => setQty((q) => Math.max(1, q - 1))} style={{ width: 44, height: 44, border: `2px solid ${LINE}`, fontSize: 20 }}>−</button>
              <b aria-live="polite" style={{ fontFamily: MONO, minWidth: 20, textAlign: "center" }}>{qty}</b>
              <button type="button" aria-label="Más" onClick={() => setQty((q) => Math.min(10, q + 1))} style={{ width: 44, height: 44, border: `2px solid ${LINE}`, fontSize: 20 }}>+</button>
            </div>

            <button type="button" disabled={!size} onClick={add} style={{ minHeight: 48, width: "100%", border: `2px solid ${RED}`, background: RED, color: INK, fontFamily: MONO, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", opacity: size ? 1 : 0.5, cursor: size ? "pointer" : "not-allowed" }}>
              {size ? "Sumar al pedido" : "Elegí un talle"}
            </button>
            {error && <p role="alert" style={{ margin: 0, fontFamily: MONO, fontSize: 13, color: RED }}>{error}</p>}
          </>
        )}
        {!forSale && <p style={{ margin: 0, fontFamily: MONO, fontSize: 14 }}>Pieza de archivo: no está a la venta.</p>}
      </div>
    </div>
  );
}

export default function ProductModal() {
  const id = useShopUi((s) => s.productId);
  const close = useShopUi((s) => s.closeProduct);
  const valid = id !== null && !!getProduct(id)?.listed;
  return (
    <Modal open={valid} onClose={close} label="Ficha de remera">
      {valid && <Sheet key={id} id={id!} />}
    </Modal>
  );
}
