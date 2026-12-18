import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { OrderPayload } from "@/lib/orders";

/** Pedido hecho desde este dispositivo. La clave (`token`) solo vive acá: permite cancelarlo después. */
export interface MyOrder extends OrderPayload {
  code: string;
  token: string;
  at: string;
  status: "Pendiente" | "Cancelado";
}

interface OrdersState {
  orders: MyOrder[];
  add: (o: MyOrder) => void;
  markCancelled: (code: string) => void;
}

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => ({
      orders: [],
      add: (o) => set((s) => ({ orders: [o, ...s.orders] })),
      markCancelled: (code) => set((s) => ({ orders: s.orders.map((o) => (o.code === code ? { ...o, status: "Cancelado" } : o)) })),
    }),
    { name: "badder-orders", version: 1 }
  )
);
