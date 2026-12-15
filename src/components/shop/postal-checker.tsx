"use client";

import { useState } from "react";
import { CheckCircle2, MapPin, XCircle } from "lucide-react";
import { brand } from "@/config/brand";
import { zoneForPostal } from "@/config/store";
import { formatMoney } from "@/lib/format";

export function PostalChecker({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const [postal, setPostal] = useState("");
  const [checked, setChecked] = useState<string | null>(null);
  const zone = checked ? zoneForPostal(checked) : undefined;
  const light = tone === "light";

  return (
    <div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setChecked(postal.trim());
        }}
      >
        <label className="relative flex-1">
          <span className="sr-only">Poštanski broj</span>
          <MapPin className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            className="field pl-10"
            inputMode="numeric"
            autoComplete="postal-code"
            pattern="[0-9 ]{5,6}"
            maxLength={6}
            placeholder="Poštanski broj, npr. 11000"
            value={postal}
            onChange={(e) => {
              setPostal(e.target.value);
              setChecked(null);
            }}
            required
          />
        </label>
        <button type="submit" className={`btn ${light ? "btn-primary" : "btn-dark"} shrink-0 px-5`}>
          Proveri
        </button>
      </form>
      <div aria-live="polite" className="min-h-6">
        {checked ? (
          zone ? (
            <p className={`mt-3 flex items-start gap-2 text-sm ${light ? "text-bone" : ""}`}>
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-herb" aria-hidden />
              <span>
                <strong>Dostavljamo na vašu adresu</strong> ({zone.label}). Dostava {formatMoney(zone.fee)}
                {zone.freeFrom !== null ? `, besplatna od ${formatMoney(zone.freeFrom)}` : ""}.
              </span>
            </p>
          ) : (
            <p className={`mt-3 flex items-start gap-2 text-sm ${light ? "text-bone" : ""}`}>
              <XCircle className="mt-0.5 size-4 shrink-0 text-paprika" aria-hidden />
              <span>
                Za ovaj poštanski broj trenutno ne dostavljamo. Pozovite nas na{" "}
                <a className="font-semibold underline" href={brand.contact.phoneHref}>
                  {brand.contact.phone}
                </a>{" "}
                — obavestićemo vas kada proširimo dostavu.
              </span>
            </p>
          )
        ) : null}
      </div>
    </div>
  );
}
