import { beforeEach, describe, expect, it } from "vitest";
import { canPurchase, getProduct, optionLabels, printSku, unitPrice } from "@/lib/commerce";
import { useCartStore } from "@/store/cartStore";

const print = getProduct(20)!; // DJ AZUL: 50×70 / A3 / A4, stock 10
const tee = getProduct(31)!; // HORSES TEE: a pedido, S/M/L negro y blanco

describe("cuadros: medida y marco en el carrito", () => {
  beforeEach(() => useCartStore.setState({ lines: [] }));

  it("cobra el precio de la medida elegida", () => {
    expect(unitPrice(print, printSku("50×70", "negro"))).toBe(print.sizePrices!["50×70"]);
    expect(unitPrice(print, printSku("A4", "blanco"))).toBe(print.sizePrices!.A4);
  });

  it("describe la opción elegida", () => {
    expect(optionLabels(print, printSku("A3", "sin marco"))).toEqual(["Medida A3", "Sin marco"]);
    expect(optionLabels(print, printSku("A3", "negro"))).toEqual(["Medida A3", "Marco negro"]);
  });

  it("no deja comprar un cuadro sin medida/marco válidos", () => {
    expect(canPurchase(print)).toBe(false);
    expect(canPurchase(print, "PRINT|A0|negro")).toBe(false);
    expect(canPurchase(print, printSku("A3", "negro"))).toBe(true);
  });

  it("guarda cada medida/marco como línea aparte", () => {
    const add = useCartStore.getState().addItem;
    expect(add(print.id, printSku("A3", "negro")).ok).toBe(true);
    expect(add(print.id, printSku("A4", "blanco")).ok).toBe(true);
    expect(useCartStore.getState().lines.map((l) => l.sku)).toEqual([printSku("A3", "negro"), printSku("A4", "blanco")]);
  });

  it("el stock del cuadro se comparte entre sus líneas", () => {
    const add = useCartStore.getState().addItem;
    expect(add(print.id, printSku("A3", "negro"), 7).ok).toBe(true);
    expect(add(print.id, printSku("A4", "negro"), 4).ok).toBe(false); // 7 + 4 > 10
    expect(add(print.id, printSku("A4", "negro"), 3).ok).toBe(true);
  });
});

describe("remeras a pedido", () => {
  beforeEach(() => useCartStore.setState({ lines: [] }));

  it("se compran sin stock cargado y muestran talle y color", () => {
    expect(canPurchase(tee, "HRS-NEGRO-M")).toBe(true);
    expect(optionLabels(tee, "HRS-NEGRO-M")).toEqual(["Talle M", "Negro"]);
    expect(unitPrice(tee, "HRS-NEGRO-M")).toBe(25000);
    expect(useCartStore.getState().addItem(tee.id, "HRS-NEGRO-M").ok).toBe(true);
  });
});
