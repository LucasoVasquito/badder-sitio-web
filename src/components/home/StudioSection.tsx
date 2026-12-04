import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { consultHref, studioAreas } from "@/data/studio";
import { people } from "@/data/people";
import { contact } from "@/data/site";
import { useFontCycle } from "./useFontCycle";

const MONO = "'IBM Plex Mono',monospace";
const INK = "#0A0A09";
const PAPER = "#F2EFE6";
const TAPE = "rgba(214,206,180,.85)";
const CARD_W = 320;

/**
 * Imagen de trabajo por servicio (de public/). OCULTA por ahora: la reemplaza la ventana de información.
 * Para volver a mostrarla dentro de la ventana, poner SHOW_WORK_IMAGE en true. null = falta imagen propia.
 */
const SHOW_WORK_IMAGE = false;
const WORK: Record<string, string | null> = {
  mixing: "/img/cover-not-rules.webp",
  mastering: "/img/cover-beeacks.webp",
  "dj-set-recording": "/img/p-emergent.webp",
  "music-production": "/img/cover-club-motion.webp",
  photography: "/img/p-capital.webp",
  "event-coverage": "/img/p-rosset.webp",
  "video-editing": "/img/p-verano2025.webp",
  motion: "/img/p-flash.webp",
  flyers: "/img/f-4.webp",
  presskits: "/_thumbs/presskits/presskit (1).png",
  identity: "/img/p-drop3.webp",
  web: null,
};

const services = studioAreas.flatMap((a) => a.services.filter((s) => s.confirmed).map((s) => ({ ...s, area: a.title })));
const personById = new Map(people.map((p) => [p.id, p]));

// 03 Studio — menú de flyer con los servicios reales. Al pasar el mouse (o tocar, o enfocar con teclado) un servicio
// se abre una ventana fija junto a él con la info básica, quiénes lo hacen y un botón de contacto.
// La ventana no sigue al cursor para que se pueda llegar a su botón. Fondo acento A (alternancia de la home).
export default function StudioSection() {
  const title = useFontCycle("studio");
  const [active, setActive] = useState<string | null>(null);
  const [pos, setPos] = useState({ left: 0, top: 0 });
  const listRef = useRef<HTMLDivElement>(null);
  const lastPointer = useRef("mouse");

  // Ubica la ventana junto al servicio, sin salirse del ancho de la lista (en mobile ocupa todo el ancho, bajo la fila).
  const openAt = (id: string, row: HTMLElement) => {
    const list = listRef.current?.getBoundingClientRect();
    if (!list) return;
    const r = row.getBoundingClientRect();
    const narrow = list.width < CARD_W * 1.8;
    const left = narrow ? 0 : Math.min(Math.max(0, r.right - list.left - CARD_W * 0.55), list.width - CARD_W);
    const top = narrow ? r.bottom - list.top + 6 : r.top - list.top + r.height / 2 - 24;
    setPos({ left, top });
    setActive(id);
  };

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActive(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  const current = services.find((s) => s.id === active);
  const team = (current?.team ?? []).map((id) => personById.get(id)).filter(Boolean) as typeof people;
  const img = current && SHOW_WORK_IMAGE ? WORK[current.id] : null;
  const rot = current ? ((services.indexOf(current) % 3) - 1) * 1.5 : 0;
  const narrow = (listRef.current?.getBoundingClientRect().width ?? 1000) < CARD_W * 1.8;

  return (
    <section id="studio" data-screen-label="03 Studio" style={{ position: "relative", overflow: "hidden", background: "var(--a-c,#FF2B1C)", color: INK, padding: "clamp(60px,8vw,120px) clamp(16px,3vw,40px)" }}>
      {/* Halftone en una esquina */}
      <div aria-hidden style={{ position: "absolute", left: "-8%", bottom: "-12%", width: "60%", height: "70%", backgroundImage: `radial-gradient(${INK} 1.2px,transparent 1.8px)`, backgroundSize: "8px 8px", WebkitMaskImage: "radial-gradient(circle at 20% 80%,#000 0,transparent 65%)", maskImage: "radial-gradient(circle at 20% 80%,#000 0,transparent 65%)", opacity: 0.5 }} />

      <div style={{ position: "relative", display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 24 }}>
        <h2 {...title.bind} className="t-studio" style={{ margin: 0, cursor: "pointer", fontFamily: title.fontFamily, fontWeight: 400, fontSize: "clamp(64px,12vw,210px)", lineHeight: 0.85, textTransform: "uppercase", color: PAPER, textShadow: `6px 6px 0 ${INK}`, transform: "rotate(-2deg)", transformOrigin: "left bottom" }}>Studio</h2>
      </div>

      <div
        ref={listRef}
        onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
        style={{ position: "relative", marginTop: "clamp(36px,5vw,64px)", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", columnGap: "clamp(24px,4vw,64px)", borderTop: `3px solid ${INK}` }}
      >
        {services.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className="hv-svc"
            aria-expanded={active === s.id}
            aria-controls="studio-info"
            aria-label={`${s.name}: ${s.brief}`}
            onPointerEnter={(e) => e.pointerType === "mouse" && openAt(s.id, e.currentTarget)}
            onFocus={(e) => {
              // Solo foco de teclado: el tap también enfoca en Android y ya lo resuelve onClick.
              if (e.currentTarget.matches(":focus-visible")) openAt(s.id, e.currentTarget);
            }}
            onPointerDown={(e) => (lastPointer.current = e.pointerType)}
            onClick={(e) => {
              // Táctil: tocar abre, tocar de nuevo cierra. (Safari iOS no expone pointerType en el click.)
              if (lastPointer.current !== "mouse") {
                if (active === s.id) setActive(null);
                else openAt(s.id, e.currentTarget);
              }
            }}
            style={{ all: "unset", cursor: "pointer", display: "grid", gridTemplateColumns: "auto 1fr", columnGap: 14, alignItems: "baseline", padding: "14px 0", minHeight: 44, borderBottom: `1px solid ${INK}`, transition: "transform .15s" }}
          >
            <span style={{ fontFamily: MONO, fontSize: 13, letterSpacing: ".1em" }}>{String(i + 1).padStart(2, "0")}</span>
            <span>
              <span className="hv-svc-name" style={{ display: "block", fontFamily: "'Roboto Condensed Bold',sans-serif", fontSize: "clamp(26px,2.6vw,40px)", lineHeight: 1, textTransform: "uppercase", color: active === s.id ? PAPER : INK }}>{s.name}</span>
              <span style={{ display: "block", marginTop: 4, fontFamily: "'Newsreader',serif", fontStyle: "italic", fontSize: 18, lineHeight: 1.3 }}>{s.brief}</span>
            </span>
          </button>
        ))}

        {/* Ventana de información del servicio, pegada con cinta */}
        <AnimatePresence>
          {current && (
            <motion.div
              id="studio-info"
              role="region"
              aria-label={`${current.name}: información`}
              key={current.id}
              initial={{ opacity: 0, scale: 0.92, rotate: rot - 3 }}
              animate={{ opacity: 1, scale: 1, rotate: rot }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.12 } }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              style={{ position: "absolute", left: pos.left, top: pos.top, width: narrow ? "100%" : CARD_W, zIndex: 4, background: INK, color: PAPER, padding: 18, boxShadow: `6px 6px 0 ${PAPER}`, transformOrigin: "top left" }}
            >
              <div aria-hidden style={{ position: "absolute", left: "34%", top: -12, width: 80, height: 22, background: TAPE, transform: "rotate(-4deg)" }} />
              {narrow && (
                <button type="button" onClick={() => setActive(null)} aria-label="Cerrar" style={{ all: "unset", cursor: "pointer", position: "absolute", right: 6, top: 4, width: 44, height: 44, display: "grid", placeItems: "center", fontFamily: MONO, fontSize: 22 }}>
                  ×
                </button>
              )}
              <div style={{ fontFamily: MONO, fontSize: 11, letterSpacing: ".16em", textTransform: "uppercase", color: "var(--a-c,#FF2B1C)" }}>{current.area}</div>
              <div style={{ marginTop: 6, fontFamily: "'Roboto Condensed Bold',sans-serif", fontSize: 24, lineHeight: 1.05, textTransform: "uppercase", paddingRight: narrow ? 36 : 0 }}>{current.name}</div>
              {img && <img src={img} alt="" decoding="async" style={{ marginTop: 12, width: "100%", aspectRatio: "16/10", objectFit: "cover", display: "block" }} />}
              {current.includes.length > 0 && (
                <ul style={{ margin: "12px 0 0", padding: 0, listStyle: "none", fontFamily: "'Newsreader',serif", fontSize: 16, lineHeight: 1.35 }}>
                  {current.includes.map((it) => (
                    <li key={it} style={{ display: "flex", gap: 8 }}>
                      <span aria-hidden style={{ color: "var(--a-c,#FF2B1C)" }}>→</span>
                      {it}
                    </li>
                  ))}
                </ul>
              )}
              {team.length > 0 && (
                <div style={{ marginTop: 14, paddingTop: 10, borderTop: `1px dashed rgba(242,239,230,.35)` }}>
                  <div style={{ fontFamily: MONO, fontSize: 11, letterSpacing: ".16em", textTransform: "uppercase", opacity: 0.7 }}>Equipo</div>
                  <ul style={{ margin: "6px 0 0", padding: 0, listStyle: "none", fontFamily: MONO, fontSize: 13, lineHeight: 1.5, letterSpacing: ".04em" }}>
                    {team.map((p) => (
                      <li key={p.id}>{p.name}</li>
                    ))}
                  </ul>
                </div>
              )}
              <a
                href={consultHref(contact.email, current.name)}
                style={{ marginTop: 16, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 44, background: "var(--a-c,#FF2B1C)", color: INK, fontFamily: "'Roboto Condensed Bold',sans-serif", fontSize: 20, textTransform: "uppercase", textDecoration: "none" }}
              >
                Consultar →
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "flex-end", marginTop: "clamp(40px,5vw,72px)" }}>
        <Link
          to="/studio"
          className="hv-sello"
          aria-label="Ir a Studio"
          style={{ width: "clamp(150px,16vw,190px)", aspectRatio: "1/1", borderRadius: "50%", background: PAPER, color: INK, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Roboto Condensed Bold',sans-serif", fontSize: "clamp(30px,3vw,40px)", textTransform: "uppercase", transform: "rotate(-10deg)", boxShadow: `6px 6px 0 ${INK}`, border: `3px solid ${INK}` }}
        >
          Studio →
        </Link>
      </div>
    </section>
  );
}
