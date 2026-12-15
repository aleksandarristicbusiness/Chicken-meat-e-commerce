import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { isTestMode } from "@/config/store";
import { cardPaymentsEnabled } from "@/lib/payments";

export const metadata: Metadata = {
  title: "Plaćanje",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <div className="container-x pt-8 pb-16 md:pt-12">
      <h1 className="display mb-1 text-5xl md:text-6xl">Završetak kupovine</h1>
      <p className="mb-8 text-muted">Bez registracije — samo podaci potrebni za isporuku.</p>
      <CheckoutForm cardEnabled={cardPaymentsEnabled()} testMode={isTestMode} />
    </div>
  );
}
