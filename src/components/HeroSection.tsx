import { Marquee } from "@/components/flyer";

const MONO = "'IBM Plex Mono',monospace";
const ITEMS = ["Badder Experience", "/", "La Plata — AR", "/", "Música", "/", "Cultura de club", "/", "Diseño", "/", "Fotografía", "/", "Indumentaria", "/", "Est. 2024", "/"];

// 01 Hero — introducción BADDER, tal cual la maqueta. Vuelve como primera sección (antes del Drop 3).
export default function HeroSection() {
  return (
    <section id="top" data-screen-label="01 Hero" className="min-h-svh-fb" style={{ position: "relative", overflow: "hidden", background: "#0A0A09" }}>
      {/* Galgo de fondo: plano medio-detalle de cabeza y lomo, recortado y fundido con la trama */}
      <div aria-hidden data-depth="-12" style={{ position: "absolute", inset: "-4%", zIndex: 0, pointerEvents: "none", backgroundImage: "url(/img/d3-clifford-rojo.webp)", backgroundRepeat: "no-repeat", backgroundSize: "max(240%, 440vh)", backgroundPosition: "96% 4%", opacity: 0.32, mixBlendMode: "screen", WebkitMaskImage: "radial-gradient(ellipse at 60% 45%,#000 30%,transparent 85%)", maskImage: "radial-gradient(ellipse at 60% 45%,#000 30%,transparent 85%)" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(242,239,230,.16) 1.1px,transparent 1.7px)", backgroundSize: "7px 7px", WebkitMaskImage: "radial-gradient(ellipse at 50% 45%,#000 20%,transparent 75%)", maskImage: "radial-gradient(ellipse at 50% 45%,#000 20%,transparent 75%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: "calc(68px + env(safe-area-inset-top, 0px))", background: "var(--a-c,#FF2B1C)", color: "#0A0A09", overflow: "hidden", whiteSpace: "nowrap", zIndex: 6, transform: "rotate(-1.2deg)", margin: "0 -2%" }}>
        <Marquee speed={0.6} style={{ gap: 28, padding: "7px 0", fontFamily: "'Doto',monospace", fontWeight: 900, fontSize: 22, letterSpacing: ".04em", textTransform: "uppercase" }}>
          {ITEMS.map((t, i) => <span key={i}>{t}</span>)}
        </Marquee>
      </div>
      <div style={{ position: "absolute", left: "-5%", width: "110%", top: "64%", height: 30, transform: "rotate(-4deg)", zIndex: 4, opacity: 0.9 }}>
        <svg aria-hidden width="100%" height="30" style={{ display: "block" }}><rect width="100%" height="30" fill="url(#barbW)" /></svg>
      </div>
      {/* Segundo alambre, perpendicular al primero (-4° + 90° = 86°): cruza el hero de arriba abajo del lado derecho */}
      <div aria-hidden style={{ position: "absolute", left: "74%", top: "50%", width: "max(160vh,1200px)", height: 30, transform: "translate(-50%,-50%) rotate(86deg)", zIndex: 4, opacity: 0.9, pointerEvents: "none" }}>
        <svg aria-hidden width="100%" height="30" style={{ display: "block" }}><rect width="100%" height="30" fill="url(#barbW)" /></svg>
      </div>
      <div className="min-h-svh-fb" style={{ position: "relative", zIndex: 3, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "120px 4vw 140px" }}>
        <div data-depth="10" style={{ position: "relative", width: "min(78vw,58svh,560px)" }}>
          <img src="/img/badder-logo-nuevo.webp" alt="Badder Experience" width={927} height={927} {...{ fetchpriority: "high" }} style={{ width: "100%", height: "auto", display: "block", filter: "url(#warp)" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 64, background: "repeating-conic-gradient(#141413 0 25%,#1f1f1d 0 50%) 0 0/64px 64px", zIndex: 1 }} />
      <div style={{ position: "absolute", left: "clamp(16px,3vw,40px)", right: "clamp(16px,3vw,40px)", bottom: 20, display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", fontFamily: MONO, fontSize: 12, letterSpacing: ".16em", textTransform: "uppercase", zIndex: 6 }}>
        <span>Espacio creativo multidisciplinario</span><span>La Plata, Argentina</span><span>@badder.experience</span><span>Scroll ↓</span>
      </div>
    </section>
  );
}
