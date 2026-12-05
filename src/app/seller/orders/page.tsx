"use client";

import { useCallback, useEffect, useState } from "react";
import { formatRupiah } from "@/lib/catalog";

type Order = {
  id: string;
  order_number: string;
  customer_name: string;
  customer_whatsapp: string;
  pickup_location: string;
  customer_note: string | null;
  payment_method: string;
  status: string;
  subtotal_idr: number;
  created_at: string;
  order_items?: Array<{
    menu_name: string;
    quantity: number;
    line_total_idr: number;
  }>;
};

const next: Record<string, string> = {
  pending_confirmation: "processing",
  processing: "ready_for_pickup",
  ready_for_pickup: "completed",
};
const labels: Record<string, string> = {
  pending_confirmation: "Menunggu Konfirmasi",
  processing: "Diproses",
  ready_for_pickup: "Siap Diambil",
  completed: "Selesai",
};
const REQUEST_TIMEOUT_MS = 15_000;

async function fetchOrders() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch("/api/seller/orders", {
      cache: "no-store",
      signal: controller.signal,
    });
    const result = await response.json().catch(() => null);

    if (response.status === 401) {
      throw new Error("Sesi penjual tidak valid atau telah berakhir. Silakan masuk kembali.");
    }
    if (!response.ok) {
      throw new Error(result?.error || `Daftar pesanan gagal dimuat (HTTP ${response.status}).`);
    }
    if (!Array.isArray(result?.orders)) {
      throw new Error("Respons daftar pesanan tidak valid. Coba muat ulang.");
    }
    return result.orders as Order[];
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("Permintaan melewati batas waktu. Periksa koneksi lalu coba lagi.");
    }
    if (error instanceof TypeError) {
      throw new Error("Koneksi ke server gagal. Periksa jaringan lalu coba lagi.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export default function SellerOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (initial = false) => {
    if (initial) setLoading(true);
    setRefreshing(true);
    setError("");
    try {
      setOrders(await fetchOrders());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Daftar pesanan gagal dimuat.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(true);
    const interval = setInterval(() => void load(), 10_000);
    return () => clearInterval(interval);
  }, [load]);

  async function advance(number: string, status: string) {
    setError("");
    try {
      const response = await fetch(`/api/seller/orders/${encodeURIComponent(number)}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error || `Perubahan status gagal (HTTP ${response.status}).`);
      await load();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Perubahan status gagal.");
    }
  }

  async function logout() {
    try {
      await fetch("/api/seller/logout", { method: "POST" });
    } finally {
      window.location.assign("/seller/login");
    }
  }

  return (
    <main className="container content seller-page">
      <header>
        <div><p className="section-kicker">DAPUR MBA YUNA</p><h1>Pesanan masuk</h1></div>
        <button className="secondary-button" onClick={logout}>Keluar</button>
      </header>
      {error && <p role="alert">{error} {error.startsWith("Sesi penjual") && <a href="/seller/login">Masuk kembali</a>}</p>}
      {loading ? (
        <p role="status">Memuat pesanan…</p>
      ) : error ? (
        <button className="secondary-button" onClick={() => void load(true)} disabled={refreshing}>
          {refreshing ? "Mencoba lagi…" : "Coba muat ulang"}
        </button>
      ) : orders.length === 0 ? (
        <p>Belum ada pesanan.</p>
      ) : (
        orders.map((order) => (
          <article className="seller-order" key={order.id}>
            <header>
              <div><h2>{order.order_number}</h2><p>{new Date(order.created_at).toLocaleString("id-ID")}</p></div>
              <strong>{labels[order.status] || order.status}</strong>
            </header>
            <p><b>{order.customer_name}</b> · {order.customer_whatsapp}</p>
            <p>Pickup: {order.pickup_location}</p>
            {order.customer_note && <p>Catatan: {order.customer_note}</p>}
            <ul>{order.order_items?.map((item, index) => <li key={`${item.menu_name}-${index}`}>{item.quantity}× {item.menu_name} — {formatRupiah(item.line_total_idr)}</li>)}</ul>
            <p>{order.payment_method === "cash" ? "Tunai" : "QRIS simulasi"} · Total {formatRupiah(order.subtotal_idr)}</p>
            {next[order.status] && <button className="primary-button" onClick={() => void advance(order.order_number, next[order.status])}>Tandai: {labels[next[order.status]]}</button>}
          </article>
        ))
      )}
    </main>
  );
}
