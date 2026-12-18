import { useEffect, useRef, type ReactNode } from "react";
import { useScrollLock } from "@/hooks/useScrollLock";

const INK = "#0A0A09";
const PAPER = "#F2EFE6";
const RED = "#FF2B1C";

const FOCUSABLE = 'button:not(:disabled),a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])';

/**
 * Modal propio (no <dialog> nativo): el nativo vive en la capa superior y taparía el cursor-punto del sitio (z 10000).
 * Escape cierra, el foco queda atrapado y vuelve al elemento que lo abrió; clic en el fondo cierra.
 */
export default function Modal({ open, onClose, label, children, maxWidth = 980 }: { open: boolean; onClose: () => void; label: string; children: ReactNode; maxWidth?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollLock(open);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab" || !ref.current) return;
      const f = Array.from(ref.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1], cur = document.activeElement;
      if (e.shiftKey && (cur === first || cur === ref.current)) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && cur === last) { first.focus(); e.preventDefault(); }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div onClick={(e) => e.target === e.currentTarget && onClose()} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100dvh", maxHeight: "100%", zIndex: 300, background: "rgba(0,0,0,.78)", display: "grid", placeItems: "center", padding: 12 }}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        style={{ position: "relative", width: `min(${maxWidth}px, 100%)`, maxHeight: "100%", overflow: "auto", background: `${INK} url(/shop/tex.jpg) center/cover`, color: PAPER, boxShadow: `12px 12px 0 ${RED}`, outline: "none" }}
      >
        {/* ✕ fijo: contenedor sticky de alto 0 para que quede arriba aunque el contenido scrollee */}
        <div style={{ position: "sticky", top: 0, height: 0, zIndex: 5 }}>
          <button type="button" onClick={onClose} aria-label="Cerrar" style={{ position: "absolute", right: 10, top: 10, width: 44, height: 44, border: 0, background: RED, color: INK, fontSize: 22, cursor: "pointer" }}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
