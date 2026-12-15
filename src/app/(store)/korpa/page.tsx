import type { Metadata } from "next";
import { CartPage } from "@/components/cart/cart-page";

export const metadata: Metadata = {
  title: "Korpa",
  robots: { index: false },
};

export default function KorpaPage() {
  return (
    <div className="container-x pt-8 pb-16 md:pt-12">
      <h1 className="display mb-6 text-5xl md:text-6xl">Korpa</h1>
      <CartPage />
    </div>
  );
}
