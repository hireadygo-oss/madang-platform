"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { categories, filterMenuItems, formatRupiah, menuItems } from "@/lib/catalog";
import { Icon } from "./Icon";

type Menu = (typeof menuItems)[number];
type Row = { key: string; item: Menu; quantity: number; addons: string[] };
const extras = [
  { id: "egg", label: "Telur tambahan", price: 5000 },
  { id: "perkedel", label: "Perkedel", price: 2000 },
];
const surveyUrl = "https://docs.google.com/forms/d/e/1FAIpQLSe2JXoY5oUzAkJpuqpaxO4FrW-wQ3trV5MUMs2TbxJqWXPy9g/viewform";

function rowPrice(row: Row) {
  return (row.item.price + extras.filter((extra) => row.addons.includes(extra.id)).reduce((sum, extra) => sum + extra.price, 0)) * row.quantity;
}

const navStatusCopy = {
  posting: {
    kicker: "POSTING",
    title: "Fitur Review Masih Dikembangkan.",
    description: "Saat ini kamu bisa mencoba alur jelajah menu dan simulasi pemesanan Dapur Mba Yuna terlebih dahulu.",
  },
  tersimpan: {
    kicker: "TERSIMPAN",
    title: "Fitur Tersimpan Masih Dikembangkan.",
    description: "Simpan dapur dan menu favorit akan hadir pada pengembangan berikutnya.",
  },
  profil: {
    kicker: "PROFIL",
    title: "Fitur Profil Masih Dikembangkan.",
    description: "Pada tahap usability demo ini, seluruh alur berjalan dalam mode tamu tanpa login.",
  },
} as const;

export function UsabilityDemo() {
  const [category, setCategory] = useState("Semua");
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [detail, setDetail] = useState<Menu | null>(null);
  const [detailQty, setDetailQty] = useState(1);
  const [detailExtras, setDetailExtras] = useState<string[]>([]);
  const [step, setStep] = useState<"browse" | "cart" | "checkout" | "done">("browse");
  const [activeNav, setActiveNav] = useState<"beranda" | "jelajah">("beranda");
  const [navStatus, setNavStatus] = useState<keyof typeof navStatusCopy | null>(null);
  const [nickname, setNickname] = useState("");
  const [pickup, setPickup] = useState("");
  const [notice, setNotice] = useState("");
  const [toast, setToast] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const pendingDetailPopRef = useRef(false);
  const queuedStepRef = useRef<"browse" | "cart" | "checkout" | "done" | null>(null);
  const popFallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSheetOpen = Boolean(detail) || step !== "browse" || Boolean(navStatus);
  const visible = useMemo(() => filterMenuItems(menuItems, category, search), [category, search]);
  const count = rows.reduce((sum, row) => sum + row.quantity, 0);
  const total = rows.reduce((sum, row) => sum + rowPrice(row), 0);
  const chosenExtras = extras.filter((extra) => detailExtras.includes(extra.id));
  const detailTotal = detail ? (detail.price + chosenExtras.reduce((sum, extra) => sum + extra.price, 0)) * detailQty : 0;

  useEffect(() => {
    const onBack = (event: PopStateEvent) => {
      if (popFallbackTimerRef.current) {
        clearTimeout(popFallbackTimerRef.current);
        popFallbackTimerRef.current = null;
      }
      setDetail(null);
      if (pendingDetailPopRef.current) {
        pendingDetailPopRef.current = false;
        const queuedStep = queuedStepRef.current;
        queuedStepRef.current = null;
        if (queuedStep) {
          window.history.pushState({ madangStep: queuedStep }, "", location.pathname + location.search);
          setStep(queuedStep);
        }
        return;
      }
      setStep(event.state?.madangStep || "browse");
    };
    window.addEventListener("popstate", onBack);
    return () => {
      window.removeEventListener("popstate", onBack);
      if (popFallbackTimerRef.current) clearTimeout(popFallbackTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isSheetOpen) return;
    const scrollY = window.scrollY;
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyLeft = body.style.left;
    const prevBodyRight = body.style.right;
    const prevBodyWidth = body.style.width;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.left = prevBodyLeft;
      body.style.right = prevBodyRight;
      body.style.width = prevBodyWidth;
      window.scrollTo({ top: scrollY, behavior: "instant" });
    };
  }, [isSheetOpen]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(timer);
  }, [toast]);

  function navigate(nextStep: "browse" | "cart" | "checkout" | "done") {
    setStep(nextStep);
    if (pendingDetailPopRef.current) {
      queuedStepRef.current = nextStep;
      return;
    }
    window.history.pushState({ madangStep: nextStep }, "", location.pathname + location.search);
  }

  function showDetail(item: Menu) {
    setDetail(item);
    setDetailQty(1);
    setDetailExtras([]);
    if (window.history.state?.madangDialog !== "detail") {
      window.history.pushState({ madangDialog: "detail" }, "", `#menu-${item.id}`);
    }
  }

  function closeDetail() {
    setDetail(null);
    if (window.history.state?.madangDialog === "detail" || location.hash.startsWith("#menu-")) {
      pendingDetailPopRef.current = true;
      if (popFallbackTimerRef.current) clearTimeout(popFallbackTimerRef.current);
      popFallbackTimerRef.current = setTimeout(() => {
        if (!pendingDetailPopRef.current) return;
        pendingDetailPopRef.current = false;
        const queuedStep = queuedStepRef.current;
        queuedStepRef.current = null;
        if (queuedStep) {
          window.history.pushState({ madangStep: queuedStep }, "", location.pathname + location.search);
          setStep(queuedStep);
        }
      }, 200);
      window.history.back();
    }
  }

  useEffect(() => {
    if (!isSheetOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (detail) {
        closeDetail();
      } else if (navStatus) {
        setNavStatus(null);
      } else if (step === "checkout") {
        navigate("cart");
      } else if (step !== "browse") {
        navigate("browse");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSheetOpen, detail, step, navStatus]);

  function addToCart() {
    if (!detail) return;
    const key = `${detail.id}:${[...detailExtras].sort().join(",")}`;
    setRows((current) => {
      const found = current.find((row) => row.key === key);
      return found
        ? current.map((row) => row.key === key ? { ...row, quantity: row.quantity + detailQty } : row)
        : [...current, { key, item: detail, quantity: detailQty, addons: [...detailExtras] }];
    });
    setNotice(`${detail.name} ditambahkan ke keranjang.`);
    setToast(`Ditambahkan ke keranjang · ${detail.name}`);
    closeDetail();
  }
  function changeQuantity(key: string, delta: number) {
    setRows((current) => current.map((row) => row.key === key ? { ...row, quantity: Math.max(0, row.quantity + delta) } : row).filter((row) => row.quantity > 0));
  }
  function complete(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!nickname.trim() || !pickup || rows.length === 0) return;
    navigate("done");
    setNotice("Simulasi selesai. Tidak ada pesanan atau pembayaran sungguhan.");
  }
  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    searchInputRef.current?.blur();
    setActiveNav("jelajah");
    const menuHeading = document.getElementById("menu-heading");
    menuHeading?.scrollIntoView({ behavior: "smooth", block: "start" });
    menuHeading?.focus({ preventScroll: true });
  }
  function selectNav(target: "beranda" | "jelajah" | keyof typeof navStatusCopy) {
    if (target === "beranda") {
      setNavStatus(null);
      setActiveNav("beranda");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (target === "jelajah") {
      setNavStatus(null);
      setActiveNav("jelajah");
      document.getElementById("menu")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setNavStatus(target);
  }

  return <>
    <a className="skip-link" href="#menu">Langsung ke menu</a>
    <header className="site-header v2-header" id="beranda"><div className="container header-content">
      <a className="brand" href="#beranda" onClick={() => setActiveNav("beranda")} aria-label="MADANG — kembali ke beranda"><img className="brand-mark" src="/logo-madang.png" width="56" height="56" alt="" /><span>MADANG<span className="brand-stop">.</span></span></a>
      <nav className="top-nav" aria-label="Navigasi utama">
        <button type="button" className="top-nav-item" aria-current={activeNav === "beranda" && !navStatus ? "page" : undefined} onClick={() => selectNav("beranda")}>Beranda</button>
        <button type="button" className="top-nav-item" aria-current={activeNav === "jelajah" && !navStatus ? "page" : undefined} onClick={() => selectNav("jelajah")}>Jelajah</button>
        <button type="button" className="top-nav-item" onClick={() => selectNav("posting")}>Posting (+)</button>
        <button type="button" className="top-nav-item" onClick={() => selectNav("tersimpan")}>Tersimpan</button>
        <button type="button" className="top-nav-item" onClick={() => selectNav("profil")}>Profil</button>
      </nav>
      <button className="cart-top" type="button" onClick={() => navigate("cart")} aria-label={`Buka keranjang, ${count} item`}><Icon name="bag"/><span className="cart-label">Keranjang</span><span className="cart-count">{count}</span></button>
    </div></header>
    <main>
      <div className="v2-stage">
        <section className="hero v2-hero" aria-labelledby="v2-hero-heading">
          <div className="container v2-hero-grid">
            <h1 id="v2-hero-heading">Perkenalkan dapur pertama kami.</h1>
            <article className="featured-kitchen-card" id="dapur" aria-labelledby="featured-kitchen-heading">
              <div className="featured-kitchen-cover"><img src="/menu/nasi-uduk.png" alt="Hidangan rumahan Dapur Mba Yuna" width="477" height="264" /></div>
              <div className="featured-kitchen-body">
                <p className="featured-kitchen-location"><Icon name="mapPin" /><span>Pradita University</span></p>
                <h2 id="featured-kitchen-heading">Dapur Mba Yuna</h2>
                <p className="featured-kitchen-description">Aneka masakan rumahan yang bisa kamu pesan untuk diambil di kampus.</p>
                <a className="primary-button featured-kitchen-cta" href="#menu" onClick={() => setActiveNav("jelajah")}>Lihat Dapur &amp; Menu</a>
              </div>
            </article>
          </div>
        </section>
      </div>
      <div className="container content v2-content">
        <section className="menu-section v2-menu-section" id="menu" aria-labelledby="menu-heading">
          <div className="v2-menu-header"><h2 id="menu-heading" tabIndex={-1}>Mau makan apa?</h2><span className="menu-counter" role="status">{visible.length} menu</span></div>
          <div className="menu-discovery"><form className="search-wrap menu-search-wrap" role="search" onSubmit={handleSearchSubmit}><Icon name="search"/><label className="sr-only" htmlFor="menu-search">Cari makanan</label><input ref={searchInputRef} id="menu-search" type="search" enterKeyHint="search" autoComplete="off" placeholder="Cari nasi uduk, lontong sayur…" value={search} onChange={(event) => setSearch(event.target.value)} /><button type="submit">Cari</button></form>
            <div className="category-pills menu-category-pills" role="group" aria-label="Kategori makanan">{categories.map((option) => <button key={option} type="button" className="category-pill" aria-pressed={category === option} onClick={() => setCategory(option)}>{option}</button>)}</div>
          </div>
          <div className="menu-grid">{visible.map((item) => <article className="food-card" key={item.id}><div className="food-photo"><img src={item.image} alt={item.name} width="477" height="264" /></div><div className="food-card-body"><p className="food-type">{item.category}</p><h3>{item.name}</h3><strong className="food-price">{formatRupiah(item.price)} <span>/ porsi</span></strong><p className="food-description">{item.description}</p><button className="add-button" type="button" onClick={() => showDetail(item)}>Lihat detail dan pilih</button></div></article>)}</div>
          {visible.length === 0 && <div className="no-results"><h3>Belum ketemu menunya</h3><p>Coba kata kunci atau kategori lain.</p><button className="primary-button" onClick={() => { setSearch(""); setCategory("Semua"); }}>Tampilkan semua menu</button></div>}
          <p className="preview-disclaimer">Katalog dan harga untuk pengujian. Tidak ada pesanan nyata.</p>
        </section>
        <section className="how-section" id="cara-pesan"><div className="how-intro"><p className="section-kicker">COBA ALURNYA</p><h2>Pilih. Atur. Selesai.</h2><p>Pilih menu, atur jumlah, lalu selesaikan simulasi. Tidak ada pembayaran.</p></div><ol className="how-steps"><li><span>01</span><div><h3>Temukan menu</h3><p>Cari makanan atau pilih kategori.</p></div></li><li><span>02</span><div><h3>Atur pesanan</h3><p>Pilih tambahan dan jumlah.</p></div></li><li><span>03</span><div><h3>Selesaikan simulasi</h3><p>Lanjutkan ke kuesioner pengalaman.</p></div></li></ol></section>
      </div>
    </main>
    <footer className={`site-footer has-bottom-nav${count > 0 ? " has-sticky-cart" : ""}`}><div className="container footer-inner"><strong>MADANG.</strong><p>Makanan rumahan, dekat dengan harimu.</p><span>Simulasi · Tidak menerima pesanan nyata</span></div></footer>
    <nav className="bottom-nav" aria-label="Navigasi bawah">
      <button type="button" className="bottom-nav-item" aria-current={activeNav === "beranda" && !navStatus ? "page" : undefined} onClick={() => selectNav("beranda")}><Icon name="home" /><span>Beranda</span></button>
      <button type="button" className="bottom-nav-item" aria-current={activeNav === "jelajah" && !navStatus ? "page" : undefined} onClick={() => selectNav("jelajah")}><Icon name="compass" /><span>Jelajah</span></button>
      <button type="button" className="bottom-nav-item bottom-nav-post" aria-label="Posting (+)" aria-expanded={navStatus === "posting"} onClick={() => selectNav("posting")}><Icon name="plusCircle" /><span>Posting</span></button>
      <button type="button" className="bottom-nav-item" aria-expanded={navStatus === "tersimpan"} onClick={() => selectNav("tersimpan")}><Icon name="bookmark" /><span>Tersimpan</span></button>
      <button type="button" className="bottom-nav-item" aria-expanded={navStatus === "profil"} onClick={() => selectNav("profil")}><Icon name="user" /><span>Profil</span></button>
    </nav>
    <div className="sr-only" role="status" aria-live="polite">{notice}</div>
    {toast && !isSheetOpen && <div className="demo-toast" aria-hidden="true">{toast}</div>}
    {count > 0 && !isSheetOpen && (
      <div className="sticky-cart-bar">
        <button className="sticky-cart-button" type="button" onClick={() => navigate("cart")}>
          <Icon name="bag" />
          <span>Lihat Keranjang · {count} item · {formatRupiah(total)}</span>
        </button>
      </div>
    )}
    {navStatus && <div className="demo-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setNavStatus(null); }}><section className="demo-sheet" role="dialog" aria-modal="true" aria-labelledby="nav-status-title"><button className="demo-close" type="button" onClick={() => setNavStatus(null)} aria-label="Tutup">×</button><p className="section-kicker">{navStatusCopy[navStatus].kicker}</p><h2 id="nav-status-title">{navStatusCopy[navStatus].title}</h2><p>{navStatusCopy[navStatus].description}</p><button className="primary-button" type="button" onClick={() => setNavStatus(null)}>Mengerti</button></section></div>}
    {detail && <div className="demo-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeDetail(); }}><section className="demo-sheet" role="dialog" aria-modal="true" aria-labelledby="detail-title"><button className="demo-close" type="button" onClick={closeDetail} aria-label="Kembali ke menu">×</button><img className="demo-detail-photo" src={detail.image} alt={detail.name} width="477" height="264" /><p className="section-kicker">{detail.category}</p><h2 id="detail-title">{detail.name}</h2><p>{detail.description}</p><strong>{formatRupiah(detail.price)} / porsi</strong>{detail.category === "Makanan Berat" && <fieldset className="demo-extras"><legend>Pilihan tambahan</legend>{extras.map((extra) => <label key={extra.id}><input type="checkbox" checked={detailExtras.includes(extra.id)} onChange={(event) => setDetailExtras((current) => event.target.checked ? [...current, extra.id] : current.filter((id) => id !== extra.id))}/>{extra.label} + {formatRupiah(extra.price)}</label>)}</fieldset>}<div className="demo-sheet-footer"><div className="qty-controls"><button type="button" aria-label="Kurangi jumlah" onClick={() => setDetailQty((qty) => Math.max(1, qty - 1))}>−</button><span>{detailQty}</span><button type="button" aria-label="Tambah jumlah" onClick={() => setDetailQty((qty) => qty + 1)}>+</button></div><button className="primary-button" type="button" onClick={addToCart}>Tambah · {formatRupiah(detailTotal)}</button></div></section></div>}
    {step !== "browse" && <div className="demo-backdrop"><section className="demo-sheet" role="dialog" aria-modal="true" aria-labelledby="step-title"><button className="demo-close" type="button" onClick={() => navigate(step === "checkout" ? "cart" : "browse")} aria-label="Kembali">×</button>
      {step === "cart" && <><p className="section-kicker">SIMULASI PESANAN</p><h2 id="step-title">Keranjang kamu</h2>{rows.length === 0 ? <div className="cart-empty"><h3>Keranjang masih kosong</h3><p>Kembali ke menu untuk memilih makanan.</p></div> : <div className="demo-cart-list">{rows.map((row) => <div className="demo-cart-row" key={row.key}><div><strong>{row.item.name}</strong><small>{row.addons.length ? extras.filter((extra) => row.addons.includes(extra.id)).map((extra) => extra.label).join(", ") : "Tanpa tambahan"}</small><span>{formatRupiah(rowPrice(row))}</span></div><div className="qty-controls"><button type="button" aria-label={`Kurangi ${row.item.name}`} onClick={() => changeQuantity(row.key, -1)}>−</button><span>{row.quantity}</span><button type="button" aria-label={`Tambah ${row.item.name}`} onClick={() => changeQuantity(row.key, 1)}>+</button></div><button type="button" className="demo-remove" onClick={() => setRows((current) => current.filter((entry) => entry.key !== row.key))}>Hapus</button></div>)}</div>}<div className="demo-sheet-footer"><strong>Total {formatRupiah(total)}</strong><button className="primary-button" type="button" disabled={rows.length === 0} onClick={() => navigate("checkout")}>Lanjut checkout</button></div><button className="secondary-button" type="button" onClick={() => navigate("browse")}>Kembali ke menu</button></>}
      {step === "checkout" && <><p className="section-kicker">LANGKAH TERAKHIR</p><h2 id="step-title">Checkout simulasi</h2><p>Hanya nama panggilan dan lokasi pickup. Tidak ada pesanan atau pembayaran sungguhan.</p><form className="demo-checkout-form" onSubmit={complete}><label>Nama panggilan<input name="nickname" value={nickname} onChange={(event) => setNickname(event.target.value)} required minLength={2} maxLength={30} autoComplete="off" /></label><label>Lokasi pickup<select name="pickup" value={pickup} onChange={(event) => setPickup(event.target.value)} required><option value="">Pilih lokasi</option><option>Lobby utama</option><option>Kantin kampus</option><option>Area parkir</option></select></label><div className="demo-sheet-footer"><strong>Total simulasi {formatRupiah(total)}</strong><button className="primary-button" type="submit">Selesaikan simulasi</button></div></form><button className="secondary-button" type="button" onClick={() => navigate("cart")}>Kembali ke keranjang</button></>}
      {step === "done" && <><p className="section-kicker">SELESAI</p><h2 id="step-title">Terima kasih sudah mencoba MADANG</h2><p className="demo-success" role="status">Simulasi selesai. Tidak ada pesanan atau pembayaran sungguhan.</p><p>Bagikan pengalamanmu melalui kuesioner singkat.</p><a className="primary-button" href={surveyUrl} target="_blank" rel="noopener noreferrer">Isi Kuesioner</a><button className="secondary-button" type="button" onClick={() => { setRows([]); navigate("browse"); }}>Kembali ke beranda</button></>}
    </section></div>}
  </>;
}
