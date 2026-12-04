import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { Link } from "react-router-dom";
import { formatPrice } from "@/lib/commerce";

const MONO = "'IBM Plex Mono',monospace";
const INK = "#0A0A09";
const PAPER = "#F2EFE6";
const RED = "#FF2B1C";

/** Lo que se va a agregar (o se agregó) al carrito: alimenta la confirmación y el mensaje de detalle. */
export interface CartPick {
  name: string;
  image?: string;
  /** Detalle de la variante, p. ej. ["Talle L", "Negro"] o ["Medida A3", "Marco negro"]. */
  details: string[];
  price?: number;
  quantity: number;
}

const row: React.CSSProperties = { display: "flex", justifyContent: "space-between", gap: 16, padding: "8px 0", borderTop: `1px dashed rgba(242,239,230,.35)` };

function Summary({ pick }: { pick: CartPick }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: pick.image ? "88px 1fr" : "1fr", gap: 16, alignItems: "start" }}>
      {pick.image && <img src={pick.image} alt="" style={{ width: 88, aspectRatio: "4/5", objectFit: "cover", display: "block", border: `2px solid ${PAPER}` }} />}
      <div style={{ fontFamily: MONO, fontSize: 13, letterSpacing: ".06em", textTransform: "uppercase" }}>
        <div style={{ fontFamily: "'Roboto Condensed Bold',sans-serif", fontSize: 22, letterSpacing: 0, lineHeight: 1.1, marginBottom: 8 }}>{pick.name}</div>
        {pick.details.map((d) => (
          <div key={d} style={row}>
            <span>{d}</span>
          </div>
        ))}
        <div style={row}>
          <span>Cantidad</span>
          <span>{pick.quantity}</span>
        </div>
        {typeof pick.price === "number" && (
          <div style={row}>
            <span>Precio</span>
            <span>{formatPrice(pick.price * pick.quantity)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

const btnBase: React.CSSProperties = { all: "unset", cursor: "pointer", boxSizing: "border-box", minHeight: 44, display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "10px 18px", fontFamily: MONO, fontSize: 13, letterSpacing: ".14em", textTransform: "uppercase" };

/** Paso 1: confirmación antes de agregar. z-index alto para quedar sobre la ficha de cuadros (z 200). */
export function AddToCartConfirm({ pick, onConfirm, onCancel }: { pick: CartPick | null; onConfirm: () => void; onCancel: () => void }) {
  return (
    <AlertDialog.Root open={!!pick} onOpenChange={(o) => !o && onCancel()}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay style={{ position: "fixed", inset: 0, zIndex: 300, background: "rgba(10,10,9,.82)" }} />
        <AlertDialog.Content
          style={{ position: "fixed", zIndex: 301, left: "50%", top: "50%", transform: "translate(-50%,-50%) rotate(-1deg)", width: "min(92vw,440px)", background: INK, color: PAPER, border: `3px solid ${PAPER}`, boxShadow: `8px 8px 0 ${RED}`, padding: 24 }}
        >
          <AlertDialog.Title style={{ margin: "0 0 4px", fontFamily: MONO, fontSize: 12, letterSpacing: ".16em", textTransform: "uppercase", color: RED }}>Confirmar</AlertDialog.Title>
          <AlertDialog.Description style={{ margin: "0 0 18px", fontFamily: "'Newsreader',serif", fontSize: 19 }}>¿Agregar esto al carrito?</AlertDialog.Description>
          {pick && <Summary pick={pick} />}
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", flexWrap: "wrap", marginTop: 22 }}>
            <AlertDialog.Cancel style={{ ...btnBase, border: `2px solid ${PAPER}`, color: PAPER }}>Cancelar</AlertDialog.Cancel>
            <AlertDialog.Action onClick={onConfirm} style={{ ...btnBase, background: RED, color: INK, fontWeight: 700 }}>
              Sí, agregar
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

/** Paso 2: mensaje con el detalle de lo agregado y el total del carrito. */
export function AddedToCart({ pick, cartCount, onClose }: { pick: CartPick; cartCount: number; onClose: () => void }) {
  return (
    <div role="status" style={{ marginTop: 16, background: INK, color: PAPER, border: `2px solid ${PAPER}`, boxShadow: `6px 6px 0 ${RED}`, padding: 18, maxWidth: 460 }}>
      <div style={{ fontFamily: MONO, fontSize: 12, letterSpacing: ".16em", textTransform: "uppercase", color: RED, marginBottom: 12 }}>✓ Agregado al carrito</div>
      <Summary pick={pick} />
      <div style={{ marginTop: 12, fontFamily: MONO, fontSize: 12, letterSpacing: ".1em", textTransform: "uppercase", opacity: 0.8 }}>
        Tenés {cartCount} {cartCount === 1 ? "producto" : "productos"} en el carrito
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
        <Link to="/cart" style={{ ...btnBase, background: RED, color: INK, fontWeight: 700 }}>
          Ver carrito →
        </Link>
        <button type="button" onClick={onClose} style={{ ...btnBase, border: `2px solid ${PAPER}`, color: PAPER }}>
          Seguir comprando
        </button>
      </div>
    </div>
  );
}
