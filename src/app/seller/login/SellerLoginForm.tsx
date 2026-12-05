"use client";

import { useState } from "react";

export default function SellerLoginForm({
  initialError,
}: {
  initialError: string;
}) {
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/seller/login", {
        method: "POST",
        cache: "no-store",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const result = await response.json().catch(() => null);

      if (response.ok) {
        window.location.assign("/seller/orders");
        return;
      }

      setError(result?.error || "Login gagal.");
    } catch {
      setError("Koneksi login gagal. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container content seller-login">
      <p className="section-kicker">DAPUR MBA YUNA</p>
      <h1>Dashboard penjual</h1>
      <p>Masuk dengan akun penjual yang sudah diotorisasi.</p>
      <form
        method="post"
        action="/api/seller/login"
        onSubmit={submit}
        autoComplete="on"
      >
        <label>
          Email
          <input
            name="email"
            type="email"
            autoComplete="username"
            required
          />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="primary-button" type="submit" disabled={busy}>
          {busy ? "Memeriksa…" : "Masuk"}
        </button>
      </form>
    </main>
  );
}
