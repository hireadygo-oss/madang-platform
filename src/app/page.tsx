"use client";

import { useMemo, useState } from "react";
import { categories, filterMenuItems, menuItems } from "@/lib/catalog";
import { Icon } from "@/components/Icon";
import { FoodCard } from "@/components/FoodCard";
import { CartDialog } from "@/components/CartDialog";
import { CheckoutDialog } from "@/components/CheckoutDialog";

export default function HomePage() {
  const [category, setCategory] = useState("Semua");
  const [search, setSearch] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const visibleItems = useMemo(
    () => filterMenuItems(menuItems, category, search),
    [category, search],
  );
  const cartCount = Object.values(quantities).reduce(
    (sum, qty) => sum + qty,
    0,
  );

  function addItem(id: string) {
    setQuantities((current) => ({ ...current, [id]: (current[id] || 0) + 1 }));
    setNotice(
      `${menuItems.find((item) => item.id === id)?.name} ditambahkan. ${cartCount + 1} item di keranjang simulasi.`,
    );
  }
  function removeItem(id: string) {
    setQuantities((current) => ({
      ...current,
      [id]: Math.max(0, (current[id] || 0) - 1),
    }));
  }
  function resetFilters() {
    setSearch("");
    setCategory("Semua");
  }

  return (
    <>
      <a className="skip-link" href="#menu">
        Langsung ke menu
      </a>
      <header className="site-header" id="beranda">
        <div className="container header-content">
          <a
            className="brand"
            href="#beranda"
            aria-label="MADANG — kembali ke beranda"
          >
            <img
              className="brand-mark"
              src="/logo-madang.png"
              width="56"
              height="56"
              alt=""
            />
            <span>
              MADANG<span className="brand-stop">.</span>
            </span>
          </a>
          <nav className="top-nav" aria-label="Navigasi utama">
            <a href="#menu">Jelajah Menu</a>
            <a href="#dapur">Kenali Dapur</a>
            <a href="#cara-pesan">Cara Pesan</a><a href="/seller/login">Penjual</a>
          </nav>
          <button
            className="cart-top"
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Buka keranjang, ${cartCount} item`}
          >
            <Icon name="bag" />
            <span className="cart-label">Keranjang</span>
            <span className="cart-count">{cartCount}</span>
          </button>
        </div>
      </header>
      <main>
        <section className="hero" aria-labelledby="hero-heading">
          <div className="container">
            <div className="hero-heading">
              <div>
                <p className="hero-eyebrow">Hai, sudah waktunya makan.</p>
                <h1 id="hero-heading">Lagi cari makanan apa hari ini?</h1>
              </div>
              <p className="hero-subtitle">
                Rasa rumahan,
                <br />
                teman di sela kesibukan.
              </p>
            </div>
            <div className="discovery-controls">
              <form
                className="search-wrap"
                role="search"
                onSubmit={(event) => {
                  event.preventDefault();
                  document.getElementById("menu-heading")?.focus();
                }}
              >
                <Icon name="search" />
                <label className="sr-only" htmlFor="menu-search">
                  Cari makanan
                </label>
                <input
                  id="menu-search"
                  type="search"
                  autoComplete="off"
                  placeholder="Cari nasi uduk, lontong sayur…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                <button type="submit">Cari</button>
              </form>
              <div
                className="category-pills"
                role="group"
                aria-label="Kategori makanan"
              >
                {categories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="category-pill"
                    aria-pressed={category === item}
                    onClick={() => setCategory(item)}
                  >
                    {item === "Semua" && <Icon name="grid" />}
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
        <div className="container content">
          <section className="intro-banner" aria-label="Informasi dapur">
            <Icon name="bowl" />
            <div>
              <strong>Cita rasa khas rumahan</strong>
              <p>Kenali menu dan cerita dari Dapur Mba Yuna.</p>
            </div>
            <a href="#dapur">
              <span className="banner-link-label">Kenali Dapurnya</span>{" "}
              <span aria-hidden="true">→</span>
            </a>
          </section>
          <section
            id="menu"
            className="menu-section"
            aria-labelledby="menu-heading"
          >
            <div className="section-heading">
              <div>
                <p className="section-kicker">PILIHAN DARI DAPUR RUMAH</p>
                <h2 id="menu-heading" tabIndex={-1}>
                  Mau makan apa?
                </h2>
                <p>Nasi, lauk, sampai teman makan. Pilih yang kamu suka.</p>
              </div>
              <span className="menu-counter" role="status">
                {visibleItems.length} menu
                {category !== "Semua" ? ` · ${category}` : " untuk dijelajahi"}
              </span>
            </div>
            <div className="menu-grid">
              {visibleItems.map((item) => (
                <FoodCard
                  key={item.id}
                  item={item}
                  quantity={quantities[item.id] || 0}
                  onAdd={() => addItem(item.id)}
                />
              ))}
            </div>
            {visibleItems.length === 0 && (
              <div className="no-results">
                <Icon name="search" />
                <h3>Belum ketemu menunya</h3>
                <p>Coba kata kunci atau kategori lainnya, ya.</p>
                <button
                  className="primary-button"
                  type="button"
                  onClick={resetFilters}
                >
                  Tampilkan semua menu
                </button>
              </div>
            )}
            <p className="preview-disclaimer">
              Katalog simulasi · Harga mengikuti contoh desain. Ketersediaan
              menu belum dikonfirmasi.
            </p>
          </section>
          <section
            id="dapur"
            className="kitchen-section"
            aria-labelledby="kitchen-heading"
          >
            <div className="kitchen-photo">
              <img
                src="/menu/nasi-uduk.png"
                width="477"
                height="264"
                alt="Nasi uduk dalam katalog Dapur Mba Yuna"
              />
              <span>Kenalan dengan dapurnya</span>
            </div>
            <div className="kitchen-copy">
              <p className="section-kicker">
                <Icon name="store" /> DAPUR DI MADANG
              </p>
              <h2 id="kitchen-heading">Dapur Mba Yuna</h2>
              <p>
                Menu rumahan untuk menemani hari kuliahmu. Mulai dari nasi uduk,
                nasi kuning, sampai lauk pelengkap yang bisa kamu pilih sendiri.
              </p>
              <a className="kitchen-button" href="#menu" onClick={resetFilters}>
                Jelajahi menu dapur <span aria-hidden="true">→</span>
              </a>
            </div>
          </section>
          <section
            id="cara-pesan"
            className="how-section"
            aria-labelledby="how-heading"
          >
            <div className="how-intro">
              <p className="section-kicker">COBA DULU DI SINI</p>
              <h2 id="how-heading">Pilih. Tambah. Atur.</h2>
              <p>Jelajahi alur keranjang tanpa membuat pesanan.</p>
            </div>
            <ol className="how-steps">
              <li>
                <span>01</span>
                <div>
                  <h3>Temukan menumu</h3>
                  <p>Cari makanan atau pilih kategori.</p>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <h3>Tambah ke keranjang</h3>
                  <p>Campurkan menu pilihanmu.</p>
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <h3>Atur jumlahnya</h3>
                  <p>Lihat subtotal dalam simulasi.</p>
                </div>
              </li>
            </ol>
          </section>
        </div>
      </main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <strong>
            MADANG<span>.</span>
          </strong>
          <p>Makanan rumahan, dekat dengan harimu.</p>
          <span>Simulasi · Tidak menerima pesanan nyata</span>
        </div>
      </footer>
      <div className="sr-only" role="status" aria-live="polite">
        {notice}
      </div>
      <CartDialog
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        quantities={quantities}
        onAdd={addItem}
        onRemove={removeItem}
        onCheckout={() => { setCartOpen(false); setCheckoutOpen(true); }}
      />
      <CheckoutDialog open={checkoutOpen} onClose={() => setCheckoutOpen(false)} quantities={quantities} onSuccess={(number, token) => { window.location.href = `/order/${number}?token=${encodeURIComponent(token)}`; }} />
    </>
  );
}
