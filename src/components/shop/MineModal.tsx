import { useState } from "react";
import { useOrdersStore } from "@/store/ordersStore";
import { useShopUi } from "@/store/shopUiStore";
import { cancelOrder } from "@/lib/orders";
import { commerce } from "@/lib/commerce";
import Modal from "./Modal";

const INK = "#0A0A09";
const PAPER = "#F2EFE6";
const RED = "#FF2B1C";
const LINE = "rgba(242,239,230,.18)";
const MONO = "'IBM Plex Mono',monospace";
const DISPLAY = "'Roboto Condensed Bold',sans-serif";

export default function MineModal() {
  const open = useShopUi((s) => s.mineOpen);
  const close = useShopUi((s) => s.closeMine);
  const { orders, markCancelled } = useOrdersStore();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  const cancel = async (code: string, token: string) => {
    setBusy(code);
    setError("");
    try {
      await cancelOrder(commerce.orderEndpoint, code, token);
      markCancelled(code);
    } catch {
      setError("No se pudo cancelar. Si ya fue entregado no se puede; si no, probá de nuevo o escribinos.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <Modal open={open} onClose={close} label="Mis pedidos" maxWidth={640}>
      <div style={{ padding: 22 }}>
        <h2 style={{ fontFamily: DISPLAY, fontSize: 38, margin: "0 0 12px", textTransform: "uppercase" }}>Mis pedidos</h2>
        {error && <p role="alert" style={{ fontFamily: MONO, fontSize: 13, color: RED }}>{error}</p>}
        {orders.length === 0 ? (
          <p style={{ fontFamily: MONO, fontSize: 13, opacity: 0.75 }}>No hay pedidos hechos desde este dispositivo.</p>
        ) : (
          orders.map((o) => {
            const off = o.status === "Cancelado";
            return (
              <div key={o.code} style={{ display: "grid", gap: 6, padding: "10px 0", borderBottom: `1px solid ${LINE}`, fontFamily: MONO }}>
                <div>
                  <b style={{ fontFamily: DISPLAY, fontSize: 22, textDecoration: off ? "line-through" : "none" }}>{o.code}</b>{" "}
                  <span style={{ fontSize: 12, fontWeight: 600, padding: "2px 8px", background: off ? "#444" : PAPER, color: off ? PAPER : INK }}>{o.status}</span>
                </div>
                <div style={{ fontSize: 13, opacity: 0.75 }}>{o.at} · {o.items.map((i) => `${i.n} ${i.c} ${i.s} x${i.q}`).join(" / ")}</div>
                {!off && (
                  <button type="button" disabled={busy === o.code} onClick={() => cancel(o.code, o.token)} style={{ minHeight: 44, border: `2px solid ${PAPER}`, fontWeight: 600, letterSpacing: ".08em" }}>
                    {busy === o.code ? "Cancelando…" : "Cancelar pedido"}
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </Modal>
  );
}
