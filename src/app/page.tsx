"use client";

import { useMemo, useState } from "react";
import { categories, filterMenuItems, formatRupiah, menuItems, cartTotal } from "@/lib/catalog";

type Quantities = Record<string, number>;

export default function HomePage() {
  const [category, setCategory] = useState("Semua");
  const [search, setSearch] = useState("");
  const [quantities, setQuantities] = useState<Quantities>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const visibleItems = useMemo(() => filterMenuItems(menuItems, category, search), [category, search]);
  const cartCount = Object.values(quantities).reduce((sum, qty) => sum + qty, 0);
  const total = cartTotal(menuItems, quantities);

  function addItem(id: string) {
    setQuantities((current) => ({ ...current, [id]: (current[id] || 0) + 1 }));
    setNotice("Ditambahkan ke keranjang simulasi.");
  }

  function removeItem(id: string) {
    setQuantities((current) => ({ ...current, [id]: Math.max(0, (current[id] || 0) - 1) }));
  }

  return (
    <main id="beranda">
      <header className="site-header">
        <div className="container header-content">
          <a className="brand" href="#beranda" aria-label="MADANG — kembali ke beranda">
            <img
              className="brand-mark"
              src="https://dev-madang-dapurmbayuna.pantheonsite.io/wp-content/uploads/2026/11/logo-madang.png"
              alt=""
            />
            <span>MADANG<span className="brand-stop">.</span></span>
          </a>
          <nav className="top-nav" aria-label="Navigasi utama">
            <a href="#menu">Jelajah Menu</a>
            <a href="#dapur">Kenali Dapur</a>
            <a href="#cara-pesan">Cara Pesan</a>
          </nav>
          <button
            className="cart-top"
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Buka keranjang simulasi, ${cartCount} item`}
          >
            <span aria-hidden="true">🛍</span> Keranjang <span className="cart-count">{cartCount}</span>
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="container hero-layout">
          <div className="hero-copy">
            <p className="hero-eyebrow">MAKAN ENAK, DEKAT DARI KAMPUS</p>
            <h1>hai! <span aria-hidden="true">👋</span><br />lagi cari makanan apa hari ini?</h1>
            <p className="hero-subtitle">Pilihan makanan rumahan untuk menemani hari kuliahmu.</p>
            <label className="search-wrap" htmlFor="menu-search">
              <span aria-hidden="true">⌕</span>
              <input id="menu-search" type="search" placeholder="Cari nasi uduk, lontong sayur..." value={search} onChange={(event) => setSearch(event.target.value)} />
              <a href="#menu" className="search-action">Cari Menu</a>
            </label>
            <div className="category-pills" aria-label="Kategori makanan">
              {categories.map((item) => (
                <button key={item} type="button" className={`category-pill ${category === item ? "selected" : ""}`} onClick={() => { setCategory(item); document.getElementById("menu")?.scrollIntoView({behavior:"smooth",block:"start"}); }}>
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="hero-side">
            <span className="location-label"><span aria-hidden="true">📍</span> Pradita University</span>
            <div className="hero-food" aria-hidden="true">
              <span className="hero-plate">🍛</span>
              <span className="hero-sparkle hero-sparkle-one">✳</span>
              <span className="hero-sparkle hero-sparkle-two">✴</span>
            </div>
            <span className="hero-sticker">Dimasak dengan sepenuh hati ♡</span>
          </div>
        </div>
      </section>

      <div className="container content">
        <section className="intro-banner" aria-label="Informasi dapur">
          <div className="banner-icon" aria-hidden="true">♨</div>
          <div>
            <strong>Cita Rasa Khas Rumahan</strong>
            <p>Fresh dibuat harian, langsung pickup di area kampus.</p>
          </div>
          <a href="#dapur" className="banner-link">Kenali Dapurnya <span aria-hidden="true">↗</span></a>
        </section>

        <section id="menu" className="menu-section" aria-labelledby="menu-heading">
          <div className="section-heading">
            <div>
              <p className="section-kicker">DARI DAPUR UNTUK KAMU</p>
              <h2 id="menu-heading">makanan rumahan di sekitar kamu</h2>
              <p>Dimasak segar dari dapur tetangga.</p>
            </div>
            <span className="menu-counter">{visibleItems.length} menu tersedia untuk dilihat</span>
          </div>
          <div className="menu-grid">
            {visibleItems.map((item) => (
              <article className="food-card" key={item.id}>
                <div className={`food-art ${item.accent}`}>
                  <span className="food-emoji" role="img" aria-label={item.name}>{item.emoji}</span>
                  <span className="food-photo-note">Visual menu sementara</span>
                </div>
                <div className="food-card-body">
                  <span className="food-type">{item.category}</span>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <div className="food-card-bottom">
                    <strong>{formatRupiah(item.price)}</strong>
                    <button type="button" className="add-button" onClick={() => addItem(item.id)} aria-label={`Tambahkan ${item.name} ke keranjang simulasi`}>+</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {visibleItems.length === 0 && (
            <div className="no-results">
              <span aria-hidden="true">🍽️</span>
              <h3>Belum ketemu menunya</h3>
              <p>Coba kata kunci atau kategori lainnya, ya.</p>
              <button type="button" onClick={() => { setSearch(""); setCategory("Semua"); }}>Tampilkan semua menu</button>
            </div>
          )}
          <p className="preview-disclaimer">Preview frontend: harga contoh mengikuti desain awal. Foto produk, stok harian, dan ketersediaan belum tersambung ke sistem.</p>
        </section>

        <section id="dapur" className="kitchen-section" aria-labelledby="kitchen-heading">
          <div className="kitchen-illustration" aria-hidden="true">
            <span>🍲</span><span className="kitchen-heart">♡</span>
          </div>
          <div className="kitchen-copy">
            <p className="section-kicker">KENALAN DULU, YUK!</p>
            <h2 id="kitchen-heading">Dapur Mba Yuna</h2>
            <p>Menu rumahan yang disiapkan untuk teman-teman kampus. Dari nasi uduk sampai lauk pelengkap, semuanya bisa kamu jelajahi di MADANG.</p>
            <div className="kitchen-tags"><span>🍽 Menu rumahan</span><span>📍 Pradita University</span><span>🕢 Pre-order 07.30 WIB</span></div>
            <a className="kitchen-button" href="#menu">Lihat Menu Hari Ini <span aria-hidden="true">→</span></a>
          </div>
        </section>

        <section id="cara-pesan" className="how-section" aria-labelledby="how-heading">
          <div className="section-heading">
            <div><p className="section-kicker">SIMPLE & PRAKTIS</p><h2 id="how-heading">Gimana cara pesan?</h2></div>
          </div>
          <div className="how-grid">
            <div><span>01</span><h3>Pilih makanan</h3><p>Jelajahi menu rumahan favoritmu.</p></div>
            <div><span>02</span><h3>Atur pesanan</h3><p>Checkout dan opsi pickup akan hadir pada tahap berikutnya.</p></div>
            <div><span>03</span><h3>Ambil di kampus</h3><p>Alur pengambilan akan dikonfirmasi saat sistem pemesanan aktif.</p></div>
          </div>
        </section>
      </div>

      <footer className="site-footer">
        <div className="container footer-inner"><strong>MADANG<span>.</span></strong><p>Makanan rumahan, dekat dengan harimu.</p><span>Prototype · Tidak menerima pesanan nyata</span></div>
      </footer>

      <div className="sr-only" role="status" aria-live="polite">{notice}</div>
      {cartOpen && (
        <div className="cart-backdrop" onClick={() => setCartOpen(false)}>
          <aside className="cart-panel" role="dialog" aria-modal="true" aria-labelledby="cart-heading" onClick={(event) => event.stopPropagation()}>
            <div className="cart-heading"><div><p>SIMULASI</p><h2 id="cart-heading">Keranjang Kamu</h2></div><button className="cart-close" type="button" onClick={() => setCartOpen(false)} aria-label="Tutup keranjang">×</button></div>
            <div className="cart-content">
              {cartCount === 0 ? <div className="cart-empty"><span>🛍</span><p>Keranjang masih kosong.</p><span>Yuk, pilih makanan favoritmu dulu!</span></div> :
                menuItems.filter((item) => (quantities[item.id] || 0) > 0).map((item) => (
                  <div className="cart-line" key={item.id}>
                    <div><strong>{item.name}</strong><small>{formatRupiah(item.price)} / porsi</small></div>
                    <div className="qty-controls"><button type="button" onClick={() => removeItem(item.id)} aria-label={`Kurangi ${item.name}`}>−</button><span>{quantities[item.id]}</span><button type="button" onClick={() => addItem(item.id)} aria-label={`Tambah ${item.name}`}>+</button></div>
                  </div>
                ))}
            </div>
            <div className="cart-footer">
              <div className="cart-total"><span>Subtotal simulasi</span><strong>{formatRupiah(total)}</strong></div>
              <p>Belum ada checkout, reservasi stok, atau pembayaran. Ini hanya preview interaksi.</p>
              <button type="button" onClick={() => setCartOpen(false)} className="cart-done">Lanjut Jelajah Menu</button>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
