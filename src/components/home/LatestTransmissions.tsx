import { useState } from "react";
import { useFontCycle } from "./useFontCycle";

const MONO = "'IBM Plex Mono',monospace";

const THORN = (h: number) => (
  <>
    <svg aria-hidden style={{ position: "absolute", left: 0, top: 0, width: "100%", height: h }}><rect width="100%" height={h} fill="url(#thornH)" /></svg>
    <svg aria-hidden style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: h, transform: "scaleY(-1)" }}><rect width="100%" height={h} fill="url(#thornH)" /></svg>
    <svg aria-hidden style={{ position: "absolute", left: 0, top: 0, width: h, height: "100%" }}><rect width={h} height="100%" fill="url(#thornV)" /></svg>
    <svg aria-hidden style={{ position: "absolute", right: 0, top: 0, width: h, height: "100%", transform: "scaleX(-1)" }}><rect width={h} height="100%" fill="url(#thornV)" /></svg>
  </>
);

const A = "var(--a-c,#FF2B1C)";
const PAPER = "#F2EFE6";
const INK = "#0A0A09";

/**
 * Lanzamientos del crew. No hay audio local de estos: cada uno enlaza a donde se puede escuchar.
 * `cover` solo donde hay tapa oficial (Bandcamp). Fuentes: Bandcamp de Address of Time / Symbiotical e Instagram.
 */
const RELEASES = [
  { title: "Meh Meh", artist: "Uriel Galeano", tag: "V.A.", note: "Corriente Alternativa · Abrakadabra", url: "https://www.instagram.com/abrakadabra.rec/p/DOTqZNKjtBL/" },
  { title: "Bad Habits", artist: "Anguis", tag: "Unreleased", url: "https://www.instagram.com/p/DggTG3SI6wc/" },
  { title: "Freaky Motion", artist: "Anguis ft. Ocampo", tag: "Unreleased", url: "https://www.instagram.com/p/DggTG3SI6wc/" },
  { title: "Motion And Emotion", artist: "Pollini", tag: "EP", note: "Address of Time · 2026", cover: "/music/motion-and-emotion.webp", url: "https://addressoftimerecords.bandcamp.com/album/pollini-motion-and-emotion-ep-046" },
  { title: "Radar Siniestro", artist: "PM199X · Uriel Galeano · Pollini", tag: "EP", note: "Address of Time · 2026", cover: "/music/radar-siniestro.webp", url: "https://addressoftimerecords.bandcamp.com/album/pm199x-uriel-galeano-pollini-radar-siniestro-ep" },
  { title: "Relax Boy", artist: "Uriel Galeano", tag: "Release", note: "Symbiotical · 2025", cover: "/music/relax-boy.webp", url: "https://symbioticalrecords.bandcamp.com/album/relax-boy" },
];
/** Estilo de cada fila (alternancia de la maqueta). */
const ROWS = [
  { ml: undefined, font: "'Roboto Condensed Bold',sans-serif", size: "clamp(30px,3.6vw,54px)", paper: false, doto: false, rot: -3 },
  { ml: "clamp(20px,8vw,120px)", font: "'Doto',monospace", size: "clamp(28px,3.3vw,50px)", paper: false, doto: true, rot: 2 },
  { ml: "clamp(8px,3vw,40px)", font: "'Roboto Condensed Bold',sans-serif", size: "clamp(30px,3.6vw,54px)", paper: true, doto: false, rot: -2 },
  { ml: "clamp(30px,12vw,200px)", font: "'Doto',monospace", size: "clamp(28px,3.3vw,50px)", paper: false, doto: true, rot: 3 },
  { ml: "clamp(14px,5vw,80px)", font: "'Roboto Condensed Bold',sans-serif", size: "clamp(30px,3.6vw,54px)", paper: false, doto: false, rot: -2 },
  { ml: "clamp(26px,10vw,160px)", font: "'Doto',monospace", size: "clamp(28px,3.3vw,50px)", paper: true, doto: true, rot: 2 },
];
const DEFAULT_FEATURED = RELEASES.findIndex((r) => r.cover);

// 02 Latest Transmissions — tal cual la maqueta. La tapa de la izquierda muestra el lanzamiento sobre el que está el
// mouse (si tiene tapa); si no, el último EP. Cada fila lleva el nombre del artista como un sticker aparte.
export default function LatestTransmissions() {
  const title = useFontCycle("trans");
  const [hover, setHover] = useState<number | null>(null);
  const featured = RELEASES[hover !== null && RELEASES[hover].cover ? hover : DEFAULT_FEATURED];

  return (
    <section id="music" data-screen-label="02 Latest Transmissions" style={{ position: "relative", background: INK, padding: "clamp(72px,9vw,140px) clamp(16px,3vw,40px) clamp(72px,8vw,120px)", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg,rgba(242,239,230,.045) 0 1px,transparent 1px 4px)", pointerEvents: "none" }} />
      <h2
        {...title.bind}
        className="hv-glitch t-trans"
        style={{ position: "relative", margin: 0, cursor: "pointer", fontFamily: title.fontFamily, fontWeight: 900, fontSize: "clamp(40px,8.6vw,160px)", lineHeight: 0.86, textTransform: "uppercase", color: A, textShadow: "4px 0 0 rgba(0,255,240,.35),-4px 0 0 rgba(255,0,90,.35)" }}
      >
        <span style={{ display: "block" }}>Latest</span>
        <span style={{ display: "block", paddingLeft: "clamp(12px,8vw,180px)", color: "transparent", WebkitTextStroke: "2px #F2EFE6" }}>Transmissions</span>
      </h2>
      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,380px),1fr))", gap: "clamp(32px,5vw,80px)", marginTop: "clamp(24px,4vw,56px)", alignItems: "start" }}>
        <div style={{ position: "relative", transform: "rotate(-2.5deg)", maxWidth: 560 }}>
          <div style={{ position: "relative", padding: 22 }}>
            {THORN(24)}
            <img key={featured.cover} src={featured.cover} width={720} height={720} alt={`${featured.title} — ${featured.artist}`} style={{ height: "auto", width: "100%", aspectRatio: "1/1", objectFit: "cover", display: "block", filter: "contrast(1.15)" }} />
          </div>
          <a
            href={featured.url}
            target="_blank"
            rel="noreferrer"
            aria-label={`Escuchar ${featured.title} de ${featured.artist} (se abre en otra pestaña)`}
            className="hv-sello"
            style={{ position: "absolute", right: -18, bottom: -26, width: 128, height: 128, borderRadius: "50%", background: A, color: INK, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: "rotate(12deg)", fontFamily: "'Roboto Condensed Bold',sans-serif", fontSize: 30, lineHeight: 0.9, textTransform: "uppercase", textAlign: "center", textDecoration: "none", boxShadow: `0 0 0 3px ${INK},0 0 0 5px ${A}`, padding: 10 }}
          >
            <span>Play</span>
            <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: ".1em", marginTop: 6 }}>{featured.title}</span>
          </a>
          <div style={{ position: "absolute", left: -10, top: -18, background: PAPER, color: INK, padding: "6px 10px", fontFamily: MONO, fontSize: 12, letterSpacing: ".14em", textTransform: "uppercase", transform: "rotate(-5deg)", maxWidth: "80%" }}>
            {featured.artist} — {featured.tag}
          </div>
          {featured.note && <div style={{ marginTop: 34, fontFamily: MONO, fontSize: 12, letterSpacing: ".14em", textTransform: "uppercase", color: PAPER, opacity: 0.7 }}>{featured.note}</div>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }} onPointerLeave={() => setHover(null)}>
          <span style={{ fontFamily: MONO, fontSize: 13, letterSpacing: ".16em", textTransform: "uppercase", marginBottom: 6 }}>Releases / click para escuchar</span>
          {RELEASES.map((r, i) => {
            const s = ROWS[i % ROWS.length];
            return (
              <a
                key={r.title}
                href={r.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`${r.title} — ${r.artist}${r.tag ? ` (${r.tag})` : ""}, se abre en otra pestaña`}
                onPointerEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                className="hv-shift"
                style={{ alignSelf: "flex-start", marginLeft: s.ml, display: "flex", flexDirection: "column", alignItems: "flex-start", color: PAPER, textDecoration: "none" }}
              >
                <span style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                  <span style={{ background: s.paper ? PAPER : A, color: INK, fontFamily: s.font, fontWeight: s.doto ? 900 : undefined, fontSize: s.size, lineHeight: 1, padding: "2px 10px", textTransform: "uppercase" }}>{r.title}</span>
                  <span style={{ fontFamily: MONO, fontSize: 12, border: `1px solid ${s.paper ? PAPER : A}`, color: s.paper ? undefined : A, padding: "2px 6px", whiteSpace: "nowrap" }}>{r.tag}</span>
                </span>
                {/* Artista: sticker aparte, chico y torcido, pegado bajo el título */}
                <span style={{ marginTop: -4, marginLeft: 14, background: s.paper ? A : PAPER, color: INK, fontFamily: MONO, fontSize: 11, letterSpacing: ".12em", textTransform: "uppercase", padding: "3px 7px", transform: `rotate(${s.rot}deg)`, boxShadow: `2px 2px 0 ${INK}`, position: "relative", zIndex: 1 }}>{r.artist}</span>
              </a>
            );
          })}
          <div style={{ display: "flex", justifyContent: "space-between", gap: 16, marginTop: 16, paddingTop: 14, borderTop: "1px dashed rgba(242,239,230,.5)", fontFamily: MONO, fontSize: 13, letterSpacing: ".12em", textTransform: "uppercase", color: PAPER }}>
            <span>Uriel Galeano</span><span>×</span><span>Anguis</span><span>×</span><span>Pollini</span>
          </div>
        </div>
      </div>
    </section>
  );
}
