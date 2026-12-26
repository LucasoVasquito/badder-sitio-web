import { useState } from "react";
import { Link } from "react-router-dom";
import { useShopUi } from "@/store/shopUiStore";
import { useCartCount } from "@/store/cartStore";
import SmartImage from "@/components/site/SmartImage";
import Notice from "@/components/site/Notice";
import { publicProducts, isForSale, priceLabel, commerce } from "@/lib/commerce";
import { contact } from "@/data/site";
import { usePageMeta } from "@/lib/usePageMeta";
import type { Product } from "@/data/products";

const INK = "#0A0A09";
const PAPER = "#F2EFE6";
const RED = "#FF2B1C";
const MONO = "'IBM Plex Mono',monospace";
const DISPLAY = "'Roboto Condensed Bold',sans-serif";
// Borde roto de cinta adhesiva
const TAPE = "polygon(0 6%,10% 0,30% 4%,52% 0,72% 3%,90% 0,100% 5%,99% 50%,100% 96%,82% 100%,60% 96%,38% 100%,18% 97%,0 100%,1% 50%)";

function Card({ p, i }: { p: Product; i: number }) {
  const forSale = isForSale(p);
  return (
    <li>
      <button
        type="button"
        onClick={() => useShopUi.getState().openProduct(p.id)}
        aria-label={`Ver ${p.name}`}
        className="block w-full text-left transition-transform hover:!rotate-0 hover:-translate-y-1 focus-visible:!rotate-0"
        style={{ background: PAPER, color: INK, padding: "8px 8px 14px", boxShadow: `8px 8px 0 ${RED}`, transform: `rotate(${i % 2 ? 0.6 : -0.6}deg)` }}
      >
        <div style={{ aspectRatio: "4/5", overflow: "hidden", background: "#ddd" }}>
          <SmartImage src={p.images[0]} thumb alt="" className="w-full h-full object-cover" />
        </div>
        <h2 className="f-anton" style={{ margin: "12px 4px 2px", fontSize: 28, lineHeight: 1 }}>{p.name}</h2>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, margin: "0 4px", fontFamily: MONO, fontSize: 13, fontWeight: 600 }}>
          <span>{forSale ? priceLabel(p) : "Archivo"}</span>
          <span>{p.fit}</span>
        </div>
        {p.colorways && p.colorways.length > 1 && (
          <div style={{ display: "flex", gap: 5, margin: "8px 4px 0" }} aria-label={`${p.colorways.length} colores`}>
            {p.colorways.map((c) => (
              <i key={c.name} style={{ width: 14, height: 14, borderRadius: "50%", border: `1.5px solid ${INK}`, background: c.hex }} />
            ))}
          </div>
        )}
      </button>
    </li>
  );
}

// Shop: grilla de remeras (estilo "badder-shop"), con los recursos de flyer del sitio.
// Los cuadros (Wheatpaste) están ocultos por ahora: los componentes siguen en src/components/shop/.
export default function Shop() {
  usePageMeta({ title: "Remeras", description: "Remeras de BADDER Season '26: elegí modelo, color y talle." });
  const cartCount = useCartCount();
  const all = publicProducts();
  const tees = all.filter((p) => p.format === "tee").sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  const anyForSale = all.some(isForSale);
  const fits = ["Todas", ...Array.from(new Set(tees.map((p) => p.fit).filter(Boolean) as string[]))];
  const [filter, setFilter] = useState("Todas");
  const shown = tees.filter((p) => filter === "Todas" || p.fit === filter);

  return (
    <main className="min-h-svh-fb pt-10 md:pt-16 pb-20 overflow-hidden" style={{ background: `${INK} url(/shop/tex.jpg) center top/cover fixed`, color: PAPER }}>
      <div className="px-5 md:px-12 max-w-[1240px] mx-auto">
        <section style={{ display: "grid", gap: 10, margin: "8px 0 28px" }}>
          <span className="f-anton" style={{ justifySelf: "start", background: RED, color: INK, padding: ".25em .7em .2em", fontSize: 24, clipPath: TAPE, transform: "rotate(-2deg)" }}>
            Season '26
          </span>
          <h1
            className="f-anton"
            style={{ margin: 0, fontSize: "clamp(64px,14vw,150px)", lineHeight: 0.9, transform: "skewX(-8deg)", textShadow: [2, 4, 6, 8, 10].map((n) => `${n}px ${n}px 0 ${RED}`).join(",") }}
          >
            Remeras
          </h1>
          <p style={{ margin: 0, maxWidth: "60ch", opacity: 0.85, fontFamily: MONO }}>
            Elegí modelo, color y talle. Confirmás el pedido y te llega un número para seguirlo o cancelarlo. Coordinamos el pago por privado.
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" onClick={() => useShopUi.getState().openMine()} style={{ minHeight: 44, padding: "0 16px", border: `2px solid ${PAPER}`, fontFamily: MONO, fontWeight: 600, letterSpacing: ".08em" }}>
              Mis pedidos
            </button>
            <button type="button" onClick={() => useShopUi.getState().openCart()} style={{ minHeight: 44, padding: "0 16px", border: `2px solid ${RED}`, background: RED, color: INK, fontFamily: MONO, fontWeight: 600, letterSpacing: ".08em" }}>
              Carrito ({cartCount})
            </button>
          </div>
        </section>

        {!anyForSale && (
          <div className="mb-10">
            <Notice title="Nuevo drop en preparación">
              Por ahora no hay prendas a la venta. Consultas en{" "}
              <a className="underline underline-offset-4 decoration-2" href={contact.instagramUrl} target="_blank" rel="noreferrer">{contact.instagramHandle}</a>.
            </Notice>
          </div>
        )}
        {anyForSale && !commerce.checkoutEnabled && (
          <p className="mb-8 label" style={{ opacity: 0.7 }}>Las compras online todavía no están habilitadas: consultá disponibilidad por Instagram o mail.</p>
        )}

        <div role="group" aria-label="Filtrar por calce" style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 6, marginBottom: 18 }}>
          {fits.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={f === filter}
              onClick={() => setFilter(f)}
              style={{ flex: "none", minHeight: 44, padding: "0 16px", border: `1px solid ${f === filter ? PAPER : "rgba(242,239,230,.18)"}`, background: f === filter ? PAPER : "rgba(10,10,9,.6)", color: f === filter ? INK : PAPER, fontFamily: MONO, fontSize: 14 }}
            >
              {f}
            </button>
          ))}
        </div>

        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,260px),1fr))", gap: 28 }}>
          {shown.map((p, i) => (
            <Card key={p.id} p={p} i={i} />
          ))}
        </ul>

        <div className="mt-16 pt-4 flex flex-wrap items-center justify-between gap-2" style={{ borderTop: "1px solid rgba(242,239,230,.18)" }}>
          <span className="label">Archivo de prendas: piezas de drops anteriores, conservadas como registro.</span>
          <Link to="/archive?filter=collections" className="label inline-flex items-center min-h-[44px] underline underline-offset-4 decoration-2">
            Ver colecciones completas →
          </Link>
        </div>
      </div>
    </main>
  );
}
