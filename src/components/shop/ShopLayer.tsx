import { useEffect } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useShopUi } from "@/store/shopUiStore";
import ProductModal from "./ProductModal";
import CartDrawer from "./CartDrawer";
import MineModal from "./MineModal";

/** Capas del shop (ficha, carrito, mis pedidos): se montan una vez y se abren desde cualquier página. */
export default function ShopLayer() {
  return (
    <>
      <ProductModal />
      <CartDrawer />
      <MineModal />
    </>
  );
}

/** Rutas viejas (/shop/:id, /cart, /pedidos): abren la capa que corresponde sobre /shop. */
export function ShopRedirect({ to }: { to: "product" | "cart" | "mine" }) {
  const { productId } = useParams();
  useEffect(() => {
    const ui = useShopUi.getState();
    if (to === "product") ui.openProduct(Number(productId));
    else if (to === "cart") ui.openCart();
    else ui.openMine();
  }, [to, productId]);
  return <Navigate to="/shop" replace />;
}
