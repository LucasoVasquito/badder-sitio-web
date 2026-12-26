import { Link } from "react-router-dom";
import { Marquee } from "@/components/flyer";
import { useFontCycle } from "./useFontCycle";

const MONO = "'IBM Plex Mono',monospace";
const A = "var(--a-c,#FF2B1C)";
const ITEMS = ["Season '26", "/", "Out now", "/", "Horses", "/", "Jesus Is King", "/", "Bling Bling", "/", "La Plata — AR", "/"];
const S = "/season26";
const thumb = (rot: number, src: string, alt: string) => (
  <div key={alt} className="hv-thumb" style={{ aspectRatio: "4/5", background: "#1a1a18", overflow: "hidden", transform: `rotate(${rot}deg)` }}>
    <img src={src} alt={alt} loading="lazy" decoding="async" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
  </div>
);

// 02 Season '26 — colección actual (Horses, Jesus Is King, Bling Bling). Las piezas son las publicaciones de lanzamiento
// (public/season26): las tres portadas "01" en abanico a la izquierda y los detalles en la fila de miniaturas. El CTA lleva al shop.
export default function CurrentDrop() {
  const title = useFontCycle("drop");
  return (
    <section id="drop" data-screen-label="02 Season 26" className="min-h-svh-fb" style={{ position: "relative", overflow: "hidden", background: "#0A0A09", display: "flex", flexDirection: "column" }}>
      {/* Anillos con tamaño fijo (svh), no relativo al alto de la sección: así no se desplazan al cargar fuentes (CLS). */}
      <div aria-hidden style={{ position: "absolute", left: "-20%", top: "-10svh", width: "90%", height: "130svh", background: `repeating-radial-gradient(circle at 50% 50%,${A} 0 9px,#0A0A09 9px 22px)`, opacity: 0.9, WebkitMaskImage: "radial-gradient(circle,#000 35%,transparent 70%)", maskImage: "radial-gradient(circle,#000 35%,transparent 70%)" }} />

      {/* Cinta superior: separa la intro BADDER de la Season '26 */}
      <div style={{ position: "relative", marginTop: 12, background: A, color: "#0A0A09", overflow: "hidden", whiteSpace: "nowrap", zIndex: 6, transform: "rotate(-1.2deg)", marginInline: "-2%" }}>
        <Marquee speed={0.6} style={{ gap: 28, padding: "7px 0", fontFamily: "'Doto',monospace", fontWeight: 900, fontSize: 22, letterSpacing: ".04em", textTransform: "uppercase" }}>
          {ITEMS.map((t, i) => <span key={i}>{t}</span>)}
        </Marquee>
      </div>

      <div style={{ position: "relative", flex: 1, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,400px),1fr))", gap: "clamp(32px,5vw,72px)", alignItems: "center", padding: "clamp(40px,6vw,90px) clamp(16px,3vw,40px) clamp(60px,7vw,100px)" }}>
        {/* Protagonista: las tres portadas de lanzamiento en abanico. Jesus Is King al frente (la más popular); Horses atrás a la izquierda; Bling Bling atrás a la derecha. */}
        <div style={{ position: "relative", maxWidth: 620, width: "100%", justifySelf: "center" }}>
          <img data-depth="14" src={`${S}/horses-1.webp`} width={1122} height={1402} alt="Horses — new release" loading="lazy" decoding="async" style={{ position: "absolute", left: "2%", top: "10%", width: "44%", height: "auto", display: "block", transform: "rotate(-8deg)", filter: "drop-shadow(8px 10px 0 rgba(0,0,0,.55))", zIndex: 1 }} />
          <img data-depth="24" src={`${S}/bling-bling-1.webp`} width={1122} height={1402} alt="Bling Bling — new release" loading="lazy" decoding="async" style={{ position: "absolute", right: "0%", top: "2%", width: "46%", height: "auto", display: "block", transform: "rotate(7deg)", filter: "drop-shadow(8px 10px 0 rgba(0,0,0,.55))", zIndex: 1 }} />
          <div data-depth="-22" style={{ position: "relative", width: "60%", margin: "14% auto 0", zIndex: 2 }}>
            <img src={`${S}/jesus-1.webp`} width={1080} height={1350} alt="Jesus Is King — new release" loading="lazy" decoding="async" style={{ position: "relative", width: "100%", height: "auto", display: "block", transform: "rotate(-2deg)", filter: "drop-shadow(10px 14px 0 rgba(0,0,0,.55))" }} />
            <span style={{ position: "absolute", right: "-12%", bottom: "8%", background: "#F2EFE6", color: "#0A0A09", fontFamily: MONO, fontSize: 12, letterSpacing: ".12em", padding: "5px 8px", transform: "rotate(-5deg)", textTransform: "uppercase" }}>Out now</span>
          </div>
        </div>

        <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 20 }}>
          <span aria-hidden style={{ fontFamily: "'Pinyon Script',cursive", fontSize: "clamp(44px,5vw,80px)", lineHeight: 0.8, color: A }}>current</span>
          <h2 {...title.bind} className="hv-red t-drop" style={{ margin: "-10px 0 0", cursor: "pointer", fontFamily: title.fontFamily, fontWeight: 400, fontSize: "clamp(64px,9vw,160px)", lineHeight: 0.85, textTransform: "uppercase", color: "#F2EFE6", WebkitTextStroke: "1px #0A0A09" }}>Season<br />'26</h2>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", fontFamily: MONO, fontSize: 13, letterSpacing: ".14em", textTransform: "uppercase" }}>
            <span style={{ background: "#F2EFE6", color: "#0A0A09", padding: "5px 9px" }}>SS26</span>
            <span style={{ border: `1px dashed ${A}`, color: A, background: "#0A0A09", padding: "5px 9px" }}>Out now</span>
          </div>
          <p style={{ margin: 0, maxWidth: "44ch", fontFamily: "'Newsreader',serif", fontSize: 20, lineHeight: 1.45, textWrap: "pretty" }}><span style={{ background: "#0A0A09", padding: "2px 6px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>Horses. Jesus Is King. Bling Bling. Tres remeras, una temporada. Ya disponibles.</span></p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 10, marginTop: 8, maxWidth: 520 }}>
            {thumb(-3, `${S}/horses-2.webp`, "Horses — front detail")}
            {thumb(2, `${S}/jesus-2.webp`, "Jesus Is King — detalle")}
            {thumb(-1, `${S}/bling-bling-2.webp`, "Bling Bling — front graphic")}
            {thumb(3, `${S}/jesus-3.webp`, "Jesus Is King — puesta")}
          </div>
          <Link to="/shop" className="hv-cta inline-flex items-center min-h-[44px]" style={{ alignSelf: "flex-start", marginTop: 10, background: A, color: "#0A0A09", fontFamily: "'Roboto Condensed Bold',sans-serif", fontSize: 28, textTransform: "uppercase", padding: "12px 24px", transform: "rotate(-2deg)", boxShadow: "6px 6px 0 #F2EFE6" }}>Ir al shop →</Link>
        </div>
      </div>
    </section>
  );
}
