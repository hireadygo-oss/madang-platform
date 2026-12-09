"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { addOnOptions, categories, filterMenuItems, formatRupiah, menuItems } from "@/lib/demo-catalog";
import { Icon } from "./Icon";

type Menu = {
  id: string;
  name: string;
  category: "Makanan Berat" | "Add-On" | "Gorengan";
  price: number;
  description: string;
  image: string | null;
  compatibleWith: string[];
};
type Row = { key: string; item: Menu; quantity: number; addons: string[] };
type DemoOrder = { id: string; items: Row[] };
type DemoReview = { id: string; orderId: string; productId: string; rating: number; comment: string; createdAt: number };
const extras = addOnOptions.map((item) => ({ id: item.id, label: item.id === "telur-balado" ? "Telur tambahan" : item.name, price: item.price }));
const customizationGroups = [
  { label: "Lauk & Pendamping", ids: ["telur-balado", "perkedel", "bihun-goreng", "sayur-labu"] },
  { label: "Pelengkap", ids: ["sambal-terasi", "kerupuk"] },
  { label: "Gorengan", ids: ["bakwan-sayur", "tahu-isi-sayur", "tempe-goreng"] },
];
const featuredReviews = [
  { name: "A***", text: "Nasinya enak dan bumbunya pas." },
  { name: "R***", text: "Porsinya pas, cocok buat makan siang di kampus." },
  { name: "D***", text: "Menu rumahan yang rasanya bikin kangen rumah." },
];

function rowPrice(row: Row) {
  return (row.item.price + extras.filter((extra) => row.addons.includes(extra.id)).reduce((sum, extra) => sum + extra.price, 0)) * row.quantity;
}

export function UsabilityDemo() {
  const [category, setCategory] = useState("Semua");
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [completedOrders, setCompletedOrders] = useState<DemoOrder[]>([]);
  const [reviews, setReviews] = useState<DemoReview[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [detail, setDetail] = useState<Menu | null>(null);
  const [detailQty, setDetailQty] = useState(1);
  const [detailExtras, setDetailExtras] = useState<string[]>([]);
  const [step, setStep] = useState<"browse" | "cart" | "checkout" | "done">("browse");
  const [activeNav, setActiveNav] = useState<"beranda" | "jelajah">("beranda");
  const [navStatus, setNavStatus] = useState<"posting" | "tersimpan" | "profil" | null>(null);
  const [nickname, setNickname] = useState("");
  const [pickup, setPickup] = useState("");
  const [orderPhase, setOrderPhase] = useState<"processing" | "ready">("processing");
  const [notice, setNotice] = useState("");
  const [toast, setToast] = useState("");
  const [kitchenOpen, setKitchenOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [pinSelected, setPinSelected] = useState(false);
  const [reviewProductId, setReviewProductId] = useState("");
  const [reviewOrderId, setReviewOrderId] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const pendingDetailPopRef = useRef(false);
  const queuedStepRef = useRef<"browse" | "cart" | "checkout" | "done" | null>(null);
  const popFallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSheetOpen = Boolean(detail) || step !== "browse" || Boolean(navStatus) || kitchenOpen || exploreOpen;
  const visible = useMemo(() => filterMenuItems(menuItems, category, search), [category, search]);
  const count = rows.reduce((sum, row) => sum + row.quantity, 0);
  const total = rows.reduce((sum, row) => sum + rowPrice(row), 0);
  const compatibleExtras = detail ? extras.filter((extra) => menuItems.find((item) => item.id === extra.id)?.compatibleWith.includes(detail.id)) : [];
  const chosenExtras = extras.filter((extra) => detailExtras.includes(extra.id));
  const detailTotal = detail ? (detail.price + chosenExtras.reduce((sum, extra) => sum + extra.price, 0)) * detailQty : 0;
  const eligibleProducts = completedOrders.flatMap((order) => order.items.map((row) => ({ order, item: row.item })));
  const savedItems = menuItems.filter((item: Menu) => savedIds.includes(item.id));
  const orderedProductIds = new Set(eligibleProducts.map(({ item }) => item.id));
  const latestOrder = completedOrders[completedOrders.length - 1];
  const pickupLabel = pickup || "Titik pickup kampus";


  useEffect(() => {
    const onBack = (event: PopStateEvent) => {
      if (popFallbackTimerRef.current) {
        clearTimeout(popFallbackTimerRef.current);
        popFallbackTimerRef.current = null;
      }
      setDetail(null);
      setExploreOpen(false);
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
    if (step !== "done" || orderPhase !== "processing") return;
    const timer = window.setTimeout(() => setOrderPhase("ready"), 3000);
    return () => window.clearTimeout(timer);
  }, [step, orderPhase]);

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
    setCompletedOrders((current) => [...current, { id: `demo-order-${Date.now()}`, items: rows.map((row) => ({ ...row, addons: [...row.addons] })) }]);
    setOrderPhase("processing");
    navigate("done");
    setNotice("Simulasi selesai. Tidak ada pesanan atau pembayaran sungguhan.");
  }
  function goToMenu() {
    setKitchenOpen(false);
    setExploreOpen(false);
    setPinSelected(false);
    setActiveNav("jelajah");
    window.setTimeout(() => document.getElementById("menu-heading")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  }
  function toggleSaved(itemId: string) {
    setSavedIds((current) => current.includes(itemId) ? current.filter((id) => id !== itemId) : [...current, itemId]);
  }
  function openReview(productId = "", orderId = "") {
    const existing = reviews.find((review) => review.productId === productId && review.orderId === orderId);
    setReviewProductId(productId || eligibleProducts[0]?.item.id || "");
    setReviewOrderId(orderId || eligibleProducts[0]?.order.id || "");
    setReviewRating(existing?.rating || 5);
    setReviewComment(existing?.comment || "");
    setNavStatus("posting");
  }
  function startReview() {
    const item = latestOrder?.items[0];
    setStep("browse");
    setNavStatus(null);
    window.setTimeout(() => openReview(item?.item.id, latestOrder?.id), 0);
  }
  function submitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reviewProductId || !reviewOrderId || !reviewComment.trim()) return;
    const existing = reviews.find((review) => review.productId === reviewProductId && review.orderId === reviewOrderId);
    const review = { id: existing?.id || `review-${Date.now()}`, orderId: reviewOrderId, productId: reviewProductId, rating: reviewRating, comment: reviewComment.trim(), createdAt: existing?.createdAt || Date.now() };
    setReviews((current) => existing ? current.map((entry) => entry.id === existing.id ? review : entry) : [review, ...current]);
    setNotice("Ulasan simulasi tersimpan.");
    setToast("Ulasan simulasi tersimpan");
    setNavStatus(null);
  }
  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    searchInputRef.current?.blur();
    setActiveNav("jelajah");
    const menuHeading = document.getElementById("menu-heading");
    menuHeading?.scrollIntoView({ behavior: "smooth", block: "start" });
    menuHeading?.focus({ preventScroll: true });
  }
  function selectNav(target: "beranda" | "jelajah" | "posting" | "tersimpan" | "profil") {
    if (target === "beranda") {
      setNavStatus(null);
      setActiveNav("beranda");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (target === "jelajah") {
      setNavStatus(null);
      setActiveNav("jelajah");
      setPinSelected(false);
      setExploreOpen(true);
      window.history.pushState({ madangExplore: true }, "", location.pathname + location.search);
      return;
    }
    if (target === "posting") openReview();
    else setNavStatus(target);
  }
  function closeExplore() {
    setExploreOpen(false);
    setPinSelected(false);
    if (window.history.state?.madangExplore) window.history.back();
  }

  return <>
    <a className="skip-link" href="#menu">Langsung ke menu</a>
    <header className="site-header v2-header" id="beranda"><div className="container header-content">
      <a className="brand" href="#beranda" onClick={() => setActiveNav("beranda")} aria-label="MADANG — kembali ke beranda"><img className="brand-mark" src="/logo-madang.png" width="56" height="56" alt="" /><span>MADANG<span className="brand-stop">.</span></span></a>
      <nav className="top-nav" aria-label="Navigasi utama">
        <button type="button" className="top-nav-item" aria-current={activeNav === "beranda" && !navStatus ? "page" : undefined} onClick={() => selectNav("beranda")}>Beranda</button>
        <button type="button" className="top-nav-item" aria-current={activeNav === "jelajah" && !navStatus ? "page" : undefined} onClick={() => selectNav("jelajah")}>Jelajah</button>
        <button type="button" className="top-nav-item" onClick={() => selectNav("posting")}>Ulasan</button>
        <button type="button" className="top-nav-item" onClick={() => selectNav("tersimpan")}>Tersimpan</button>
        <button type="button" className="top-nav-item" onClick={() => selectNav("profil")}>Profil</button>
      </nav>
      <button className="cart-top" type="button" onClick={() => navigate("cart")} aria-label={`Buka keranjang, ${count} item`}><Icon name="bag"/><span className="cart-label">Keranjang</span><span className="cart-count">{count}</span></button>
    </div></header>
    <main>
      <div className="v2-stage">
        <section className="hero v2-hero" aria-labelledby="v2-hero-heading">
          <div className="container v2-hero-grid">
            <div className="v2-hero-copy"><h1 id="v2-hero-heading">Makanan rumahan dari dapur sekitar.</h1></div>
            <article className="featured-kitchen-card" id="dapur" aria-labelledby="featured-kitchen-heading">
              <div className="featured-kitchen-cover"><img src="/seller/mba-yuna/etalase.jpeg" alt="Etalase menu Dapur Mba Yuna" width="477" height="264" /></div>
              <div className="featured-kitchen-body">
                <p className="featured-kitchen-location"><Icon name="mapPin" /><span>Pradita University</span></p>
                <h2 id="featured-kitchen-heading">Dapur Mba Yuna</h2>
                <p className="featured-kitchen-description">Mba Yuna adalah penjual pertama kami.</p>
                <button className="primary-button featured-kitchen-cta" type="button" onClick={goToMenu}>Lihat Dapur &amp; Menu</button>
              </div>
            </article>
          </div>
        </section>
      </div>
      <section className="madang-story container" aria-labelledby="madang-story-title"><p className="section-kicker">MADANG ITU APA?</p><p id="madang-story-title">MADANG mempertemukan kamu dengan dapur rumahan di sekitar kampus. Pilih menu yang kamu mau, atur pesanan, lalu ambil di titik pickup yang tersedia.</p><div className="madang-story-steps" aria-label="Alur MADANG"><span>Pilih dari dapurnya</span><b aria-hidden="true">→</b><span>Pesan lebih teratur</span><b aria-hidden="true">→</b><span>Ambil di kampus</span></div></section>
      <div className="container content v2-content">
        <section className="menu-section v2-menu-section" id="menu" aria-labelledby="menu-heading">
          <div className="v2-menu-header"><h2 id="menu-heading" tabIndex={-1}>Mau makan apa?</h2><span className="menu-counter" role="status">{visible.length} menu</span></div>
          <div className="menu-discovery"><form className="search-wrap menu-search-wrap" role="search" onSubmit={handleSearchSubmit}><Icon name="search"/><label className="sr-only" htmlFor="menu-search">Cari makanan</label><input ref={searchInputRef} id="menu-search" type="search" enterKeyHint="search" autoComplete="off" placeholder="Cari makanan…" value={search} onChange={(event) => setSearch(event.target.value)} /><button type="submit">Cari</button></form>
            <div className="category-pills menu-category-pills" role="group" aria-label="Kategori makanan">{categories.map((option) => <button key={option} type="button" className="category-pill" aria-pressed={category === option} onClick={() => setCategory(option)}>{option === "Makanan Berat" ? "Menu Utama" : option}</button>)}</div>
          </div>
          <div className="menu-grid">{visible.map((item: Menu) => <article className="food-card" key={item.id}><div className="food-photo">{item.image ? <img src={item.image} alt={item.name} width="477" height="264" /> : <div className="photo-placeholder" aria-label={`Foto ${item.name} belum tersedia`}>Foto menu segera hadir</div>}</div><div className="food-card-body"><p className="food-type">{item.category === "Makanan Berat" ? "Menu Utama" : item.category}</p><div className="food-card-heading"><h3>{item.name}</h3><strong className="food-price">{formatRupiah(item.price)} <span>/ porsi</span></strong></div><button className="add-button" type="button" onClick={() => showDetail(item)} aria-label={`Pilih ${item.name}`}><Icon name="bag" /></button></div></article>)}</div>
          {visible.length === 0 && <div className="no-results"><h3>Belum ketemu menunya</h3><p>Coba kata kunci atau kategori lain.</p><button className="primary-button" onClick={() => { setSearch(""); setCategory("Semua"); }}>Tampilkan semua menu</button></div>}
          <p className="preview-disclaimer">Katalog dan harga untuk pengujian. Tidak ada pesanan nyata.</p>
        </section>
        <section className="featured-reviews" aria-labelledby="featured-reviews-heading"><div className="featured-reviews-heading"><p className="section-kicker">CERITA DARI YANG SUDAH COBA</p><h2 id="featured-reviews-heading">Ulasan pelanggan</h2></div><div className="featured-reviews-grid">{featuredReviews.map((review) => <article className="featured-review-card" key={review.name}><span className="featured-review-stars" aria-label="5 dari 5 bintang">★★★★★</span><p>“{review.text}”</p><strong>{review.name}</strong></article>)}</div></section>
        <section className="how-section" id="cara-pesan"><div className="how-intro"><p className="section-kicker">COBA ALURNYA</p><h2>Pilih. Atur. Selesai.</h2><p>Pilih menu, atur jumlah, lalu selesaikan simulasi. Tidak ada pembayaran.</p></div><ol className="how-steps"><li><span>01</span><div><h3>Temukan menu</h3><p>Cari makanan atau pilih kategori.</p></div></li><li><span>02</span><div><h3>Atur pesanan</h3><p>Pilih tambahan dan jumlah.</p></div></li><li><span>03</span><div><h3>Selesaikan simulasi</h3><p>Lihat status pesanan dan bagikan ulasan.</p></div></li></ol></section>
      </div>
    </main>
    <footer className={`site-footer has-bottom-nav${count > 0 ? " has-sticky-cart" : ""}`}><div className="container footer-inner"><strong>MADANG.</strong><p>Makanan rumahan, dekat dengan harimu.</p><span>Simulasi · Tidak menerima pesanan nyata</span></div></footer>
    <nav className="bottom-nav" aria-label="Navigasi bawah">
      <button type="button" className="bottom-nav-item" aria-current={activeNav === "beranda" && !navStatus ? "page" : undefined} onClick={() => selectNav("beranda")}><Icon name="home" /><span>Beranda</span></button>
      <button type="button" className="bottom-nav-item" aria-current={activeNav === "jelajah" && !navStatus ? "page" : undefined} onClick={() => selectNav("jelajah")}><Icon name="compass" /><span>Jelajah</span></button>
      <button type="button" className="bottom-nav-item bottom-nav-post" aria-label="Ulasan" aria-expanded={navStatus === "posting"} onClick={() => selectNav("posting")}><Icon name="bowl" /><span>Ulasan</span></button>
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
    {exploreOpen && <div className="demo-backdrop explore-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeExplore(); }}><section className="demo-sheet explore-sheet" role="dialog" aria-modal="true" aria-labelledby="explore-title"><button className="demo-close" type="button" onClick={closeExplore} aria-label="Kembali">×</button><p className="section-kicker">JELAJAH MADANG</p><h2 id="explore-title">Temukan dapur di dekat kampus</h2><div className="explore-map" aria-label="Peta ilustrasi area layanan MADANG"><span className="map-road road-one"/><span className="map-road road-two"/><span className="map-block block-one"/><span className="map-block block-two"/><button className={`explore-pin${pinSelected ? " is-selected" : ""}`} type="button" aria-pressed={pinSelected} aria-label="Lihat Dapur Mba Yuna di area Pradita University" onClick={() => setPinSelected(true)}><Icon name="mapPin" /></button><span className="map-label">Pradita University</span></div>{pinSelected ? <article className="explore-seller-card"><div><p className="section-kicker">DAPUR TERSEDIA</p><h3>Dapur Mba Yuna</h3><p>Area Pradita University</p><p>Pre-order · Pickup</p></div><button className="primary-button" type="button" onClick={goToMenu}>Lihat Dapur &amp; Menu</button></article> : <p className="explore-hint">Ketuk pin MADANG untuk melihat dapur yang tersedia.</p>}<p className="explore-future">Dapur lainnya akan hadir.</p></section></div>}
    {kitchenOpen && <div className="demo-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setKitchenOpen(false); }}><section className="demo-sheet seller-demo-sheet" role="dialog" aria-modal="true" aria-labelledby="kitchen-sheet-title"><button className="demo-close" type="button" onClick={() => setKitchenOpen(false)} aria-label="Tutup">×</button><p className="section-kicker">DAPUR MBA YUNA</p><h2 id="kitchen-sheet-title">Menu dan ulasan simulasi</h2><p>Pradita University · Menu rumahan untuk dicoba dalam alur demo.</p><div className="review-feed"><h3>Ulasan simulasi</h3>{reviews.length === 0 ? <p className="review-empty">Belum ada ulasan simulasi. Selesaikan checkout lalu bagikan pengalamanmu.</p> : reviews.slice().sort((a, b) => b.createdAt - a.createdAt).map((review) => <article className="review-card" key={review.id}><strong>{menuItems.find((item) => item.id === review.productId)?.name}</strong><span>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span><p>{review.comment}</p><small>Ulasan simulasi</small></article>)}</div><button className="primary-button" type="button" onClick={() => { setKitchenOpen(false); selectNav("jelajah"); }}>Lihat semua menu</button></section></div>}
    {navStatus && <div className="demo-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setNavStatus(null); }}><section className="demo-sheet" role="dialog" aria-modal="true" aria-labelledby="nav-status-title"><button className="demo-close" type="button" onClick={() => setNavStatus(null)} aria-label="Tutup">×</button>{navStatus === "profil" && <><p className="section-kicker">PROFIL DEMO</p><h2 id="nav-status-title">Iren Gomez</h2><p className="profile-location">Khayangan · Akun Demo</p><p>Profil fiktif untuk usability testing. Tidak perlu login dan tidak mengumpulkan data pribadi.</p><div className="profile-sections"><button type="button" onClick={() => setNavStatus(null)}>Pesanan Saya <span>{completedOrders.length}</span></button><button type="button" onClick={() => { setNavStatus("posting"); openReview(); }}>Ulasan Saya <span>{reviews.length}</span></button><button type="button" onClick={() => setNavStatus("tersimpan")}>Tersimpan <span>{savedItems.length}</span></button></div></>}{navStatus === "tersimpan" && <><p className="section-kicker">TERSIMPAN</p><h2 id="nav-status-title">Menu pilihanmu</h2>{savedItems.length === 0 ? <div className="saved-empty"><p>Belum ada menu tersimpan.</p><button className="secondary-button" type="button" onClick={() => { setNavStatus(null); selectNav("jelajah"); }}>Jelajahi menu</button></div> : <div className="saved-list">{savedItems.map((item) => <div className="saved-row" key={item.id}><div><strong>{item.name}</strong><span>{formatRupiah(item.price)}</span></div><button type="button" className="secondary-button" onClick={() => { setNavStatus(null); showDetail(item); }}>Buka</button><button type="button" className="save-button" onClick={() => toggleSaved(item.id)}>Hapus</button></div>)}</div>}</>}{navStatus === "posting" && <><p className="section-kicker">POSTING</p><h2 id="nav-status-title">Bagikan pengalamanmu</h2>{reviews.length > 0 && <div className="review-list"><h3>Ulasan Saya</h3>{reviews.map((review) => <div className="review-card" key={review.id}><strong>{menuItems.find((item) => item.id === review.productId)?.name}</strong><span>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span><p>{review.comment}</p><button className="save-button" type="button" onClick={() => openReview(review.productId, review.orderId)}>Edit ulasan</button></div>)}</div>}{eligibleProducts.length === 0 ? <div className="review-empty"><p>Selesaikan checkout simulasi terlebih dahulu agar menu yang dipesan bisa diulas.</p><button className="secondary-button" type="button" onClick={() => { setNavStatus(null); selectNav("jelajah"); }}>Kembali ke menu</button></div> : <form className="review-form" onSubmit={submitReview}><label>Produk<select value={`${reviewOrderId}:${reviewProductId}`} onChange={(event) => { const [orderId, productId] = event.target.value.split(":"); openReview(productId, orderId); }}><option value="">Pilih produk</option>{eligibleProducts.map(({ order, item }) => <option key={`${order.id}:${item.id}`} value={`${order.id}:${item.id}`}>{item.name} · {order.id}</option>)}</select></label><fieldset><legend>Rating</legend><div className="rating-options">{[1, 2, 3, 4, 5].map((rating) => <label key={rating}><input type="radio" name="rating" value={rating} checked={reviewRating === rating} onChange={() => setReviewRating(rating)} />{rating}</label>)}</div></fieldset><label>Komentar<textarea value={reviewComment} onChange={(event) => setReviewComment(event.target.value)} required minLength={2} maxLength={300} /></label><p className="review-note">Ulasan simulasi · tidak mewakili reputasi seller.</p><button className="primary-button" type="submit" disabled={!reviewProductId || !reviewComment.trim()}>Simpan ulasan simulasi</button></form>}</>}</section></div>}
    {detail && <div className="demo-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeDetail(); }}><section className="demo-sheet" role="dialog" aria-modal="true" aria-labelledby="detail-title"><button className="demo-close" type="button" onClick={closeDetail} aria-label="Kembali ke menu">×</button>{detail.image ? <img className="demo-detail-photo" src={detail.image} alt={detail.name} width="477" height="264" /> : <div className="demo-detail-photo photo-placeholder" aria-label={`Foto ${detail.name} belum tersedia`}>Foto menu segera hadir</div>}<p className="section-kicker">{detail.category}</p><h2 id="detail-title">{detail.name}</h2><p>{detail.description}</p><strong>{formatRupiah(detail.price)} / porsi</strong>{compatibleExtras.length > 0 && <div className="demo-extras"><p className="demo-extras-title">Pilihan tambahan</p>{customizationGroups.map((group) => { const options = compatibleExtras.filter((extra) => group.ids.includes(extra.id)); return options.length > 0 ? <fieldset key={group.label}><legend>{group.label}</legend>{options.map((extra) => <label key={extra.id}><input type="checkbox" checked={detailExtras.includes(extra.id)} onChange={(event) => setDetailExtras((current) => event.target.checked ? [...current, extra.id] : current.filter((id) => id !== extra.id))}/>{extra.label} + {formatRupiah(extra.price)}</label>)}</fieldset> : null; })}</div>}<div className="demo-sheet-footer"><div className="qty-controls"><button type="button" aria-label="Kurangi jumlah" onClick={() => setDetailQty((qty) => Math.max(1, qty - 1))}>−</button><span>{detailQty}</span><button type="button" aria-label="Tambah jumlah" onClick={() => setDetailQty((qty) => qty + 1)}>+</button></div><button className="primary-button" type="button" onClick={addToCart}>Tambah · {formatRupiah(detailTotal)}</button></div></section></div>}
    {step !== "browse" && <div className="demo-backdrop"><section className="demo-sheet" role="dialog" aria-modal="true" aria-labelledby="step-title"><button className="demo-close" type="button" onClick={() => navigate(step === "checkout" ? "cart" : "browse")} aria-label="Kembali">×</button>
      {step === "cart" && <><p className="section-kicker">SIMULASI PESANAN</p><h2 id="step-title">Keranjang kamu</h2>{rows.length === 0 ? <div className="cart-empty"><h3>Keranjang masih kosong</h3><p>Kembali ke menu untuk memilih makanan.</p></div> : <div className="demo-cart-list">{rows.map((row) => <div className="demo-cart-row" key={row.key}><div><strong>{row.item.name}</strong><small>{row.addons.length ? extras.filter((extra) => row.addons.includes(extra.id)).map((extra) => extra.label).join(", ") : "Tanpa tambahan"}</small><span>{formatRupiah(rowPrice(row))}</span></div><div className="qty-controls"><button type="button" aria-label={`Kurangi ${row.item.name}`} onClick={() => changeQuantity(row.key, -1)}>−</button><span>{row.quantity}</span><button type="button" aria-label={`Tambah ${row.item.name}`} onClick={() => changeQuantity(row.key, 1)}>+</button></div><button type="button" className="demo-remove" onClick={() => setRows((current) => current.filter((entry) => entry.key !== row.key))}>Hapus</button></div>)}</div>}<div className="demo-sheet-footer"><strong>Total {formatRupiah(total)}</strong><button className="primary-button" type="button" disabled={rows.length === 0} onClick={() => navigate("checkout")}>Lanjut checkout</button></div><button className="secondary-button" type="button" onClick={() => navigate("browse")}>Kembali ke menu</button></>}
      {step === "checkout" && <><p className="section-kicker">LANGKAH TERAKHIR</p><h2 id="step-title">Checkout simulasi</h2><p>Hanya nama panggilan dan lokasi pickup. Tidak ada pesanan atau pembayaran sungguhan.</p><form className="demo-checkout-form" onSubmit={complete}><label>Nama panggilan<input name="nickname" value={nickname} onChange={(event) => setNickname(event.target.value)} required minLength={2} maxLength={30} autoComplete="off" /></label><label>Lokasi pickup<select name="pickup" value={pickup} onChange={(event) => setPickup(event.target.value)} required><option value="">Pilih lokasi</option><option>Lobby utama</option><option>Kantin kampus</option><option>Area parkir</option></select></label><div className="demo-sheet-footer"><strong>Total simulasi {formatRupiah(total)}</strong><button className="primary-button" type="submit">Selesaikan simulasi</button></div></form><button className="secondary-button" type="button" onClick={() => navigate("cart")}>Kembali ke keranjang</button></>}
      {step === "done" && <><p className="section-kicker">STATUS PESANAN</p><h2 id="step-title">{orderPhase === "processing" ? "Pesanan sedang disiapkan" : "Pesanan siap diambil"}</h2><div className="order-progress" role="status"><div className={orderPhase === "processing" ? "is-active" : "is-done"}><span>✓</span><b>Pesanan diterima</b></div><div className={orderPhase === "processing" ? "is-active" : "is-done"}><span>{orderPhase === "processing" ? "●" : "✓"}</span><b>Sedang disiapkan</b></div><div className={orderPhase === "ready" ? "is-done" : ""}><span>{orderPhase === "ready" ? "✓" : "○"}</span><b>Siap diambil</b></div></div>{orderPhase === "processing" ? <p className="demo-success" role="status">Demo proses pesanan berjalan…</p> : <><div className="pickup-location-card"><Icon name="mapPin" /><div><strong>📍 Titik pickup: {pickupLabel}</strong><span>Pesananmu sudah siap diambil.</span></div></div><button className="primary-button" type="button" onClick={startReview}>Isi Ulasan</button></>}<button className="secondary-button" type="button" onClick={() => { setRows([]); navigate("browse"); }}>Kembali ke beranda</button></>}
    </section></div>}
  </>;
}
