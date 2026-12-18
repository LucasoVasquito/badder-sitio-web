import { create } from "zustand";

/** Qué capa del shop está abierta (ficha, carrito, mis pedidos) y el último pedido confirmado. No se persiste. */
export interface LastOrder { code: string; name: string; contact: string; cancelled?: boolean }

interface ShopUi {
  productId: number | null;
  cartOpen: boolean;
  mineOpen: boolean;
  lastOrder: LastOrder | null;
  openProduct: (id: number) => void;
  closeProduct: () => void;
  openCart: () => void;
  closeCart: () => void;
  openMine: () => void;
  closeMine: () => void;
  setLastOrder: (o: LastOrder | null) => void;
}

export const useShopUi = create<ShopUi>((set) => ({
  productId: null,
  cartOpen: false,
  mineOpen: false,
  lastOrder: null,
  openProduct: (id) => set({ productId: id, cartOpen: false, mineOpen: false }),
  closeProduct: () => set({ productId: null }),
  openCart: () => set({ cartOpen: true, productId: null, mineOpen: false }),
  closeCart: () => set({ cartOpen: false, lastOrder: null }),
  openMine: () => set({ mineOpen: true, cartOpen: false, productId: null }),
  closeMine: () => set({ mineOpen: false }),
  setLastOrder: (lastOrder) => set({ lastOrder }),
}));
