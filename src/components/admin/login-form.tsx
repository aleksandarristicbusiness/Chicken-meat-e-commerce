"use client";

import { useActionState } from "react";
import { adminLogin, adminLogout, type LoginState } from "@/app/actions/admin";

export function LoginForm({ testHint }: { testHint: boolean }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(adminLogin, null);
  return (
    <form action={action} className="mx-auto mt-10 w-full max-w-sm rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line">
      <h1 className="text-xl font-extrabold">Prijava</h1>
      <label htmlFor="password" className="mt-5 block text-sm font-semibold">
        Lozinka
      </label>
      <input id="password" name="password" type="password" autoComplete="current-password" required className="field mt-1.5" aria-invalid={!!state?.error} />
      {state?.error ? (
        <p role="alert" className="mt-2 text-sm font-semibold text-paprika-dark">
          {state.error}
        </p>
      ) : null}
      <button className="btn btn-dark mt-5 w-full" disabled={pending}>
        {pending ? "Prijavljivanje…" : "Prijavi se"}
      </button>
      {testHint ? <p className="mt-3 text-xs text-muted">TEST režim: podrazumevana lozinka je „admin“ (promenite preko ADMIN_PASSWORD).</p> : null}
    </form>
  );
}

export function LogoutButton() {
  return (
    <form action={adminLogout}>
      <button className="text-sm font-semibold underline">Odjava</button>
    </form>
  );
}
