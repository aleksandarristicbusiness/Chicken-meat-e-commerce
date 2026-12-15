import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CreditCard, FlaskConical } from "lucide-react";
import { mockPaymentResult } from "@/app/actions/order";
import { isTestMode } from "@/config/store";
import { getOrderByToken } from "@/lib/db";
import { formatMoney } from "@/lib/format";

export const metadata: Metadata = {
  title: "Test plaćanje",
  robots: { index: false },
};

export default function MockGatewayPage({ params }: PageProps<"/placanje/test/[token]">) {
  return (
    <div className="container-x grid min-h-[60vh] place-items-center py-16">
      <Suspense fallback={<div className="h-80 w-full max-w-md animate-pulse rounded-[var(--radius-card)] bg-cream" />}>
        <Gateway params={params} />
      </Suspense>
    </div>
  );
}

async function Gateway({ params }: { params: Promise<{ token: string }> }) {
  if (!isTestMode) notFound();
  const { token } = await params;
  const order = await getOrderByToken(token);
  if (!order) notFound();

  return (
    <div className="w-full max-w-md overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-line">
      <div className="flex items-center gap-2 bg-amber-200 px-5 py-3 text-sm font-bold text-amber-950">
        <FlaskConical className="size-4" aria-hidden /> TEST platni servis — simulacija banke
      </div>
      <div className="p-6">
        <p className="text-sm text-muted">Porudžbina {order.number}</p>
        <p className="num mt-1 text-4xl font-extrabold">{formatMoney(order.total)}</p>
        <div className="mt-5 flex items-center gap-3 rounded-2xl bg-cream p-4 text-sm">
          <CreditCard className="size-5 shrink-0" aria-hidden />
          <span>
            Ovde bi kupac uneo podatke kartice na sigurnoj (3-D Secure) stranici banke. Nijedna kartica neće biti zadužena.
          </span>
        </div>
        {order.status === "ceka-placanje" ? (
          <div className="mt-6 grid gap-2">
            <form action={mockPaymentResult}>
              <input type="hidden" name="token" value={order.token} />
              <input type="hidden" name="outcome" value="success" />
              <button className="btn btn-primary min-h-14 w-full">Simuliraj uspešno plaćanje</button>
            </form>
            <form action={mockPaymentResult}>
              <input type="hidden" name="token" value={order.token} />
              <input type="hidden" name="outcome" value="decline" />
              <button className="btn btn-outline w-full">Simuliraj odbijenu karticu</button>
            </form>
          </div>
        ) : (
          <p className="mt-6 text-sm">Ova porudžbina više ne čeka plaćanje.</p>
        )}
      </div>
    </div>
  );
}
