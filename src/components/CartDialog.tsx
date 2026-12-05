import { useEffect, useRef } from "react";
import { cartTotal, formatRupiah, menuItems } from "@/lib/catalog";
import { Icon } from "./Icon";

export function CartDialog({
  open,
  onClose,
  quantities,
  onAdd,
  onRemove,
  onCheckout,
}: {
  open: boolean;
  onClose: () => void;
  quantities: Record<string, number>;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const selectedItems = menuItems.filter(
    (item) => (quantities[item.id] || 0) > 0,
  );
  useEffect(() => {
    if (!open) return;
    const element = dialog.current;
    const previousOverflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      element?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);
  return (
    <dialog
      ref={dialog}
      className="cart-panel"
      aria-labelledby="cart-heading"
      aria-describedby="cart-description"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const controls =
          event.currentTarget.querySelectorAll<HTMLButtonElement>(
            "button:not(:disabled)",
          );
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
    >
      <div className="cart-inner">
        <div className="cart-heading">
          <div>
            <p className="section-kicker">SIMULASI PESANAN</p>
            <h2 id="cart-heading">Keranjang kamu</h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            autoFocus
          >
            <Icon name="close" />
          </button>
        </div>
        <p id="cart-description">
          Coba susun menu pilihanmu. Belum menerima pesanan nyata.
        </p>
        <div className="cart-content">
          {selectedItems.length === 0 ? (
            <div className="cart-empty">
              <Icon name="bag" />
              <h3>Keranjang masih kosong.</h3>
              <p>Pilih menu yang ingin kamu coba.</p>
            </div>
          ) : (
            selectedItems.map((item) => (
              <div className="cart-line" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <small>{formatRupiah(item.price)} / porsi</small>
                </div>
                <div className="qty-controls">
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label={`Kurangi ${item.name}`}
                  >
                    <Icon name="minus" />
                  </button>
                  <span aria-label={`${quantities[item.id]} porsi`}>
                    {quantities[item.id]}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAdd(item.id)}
                    aria-label={`Tambah ${item.name}`}
                  >
                    <Icon name="plus" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="cart-footer">
          <div className="cart-total" aria-live="polite">
            <span>Subtotal simulasi</span>
            <strong>{formatRupiah(cartTotal(menuItems, quantities))}</strong>
          </div>
          <p>
            Tidak ada checkout, reservasi stok, atau pembayaran pada simulasi
            ini.
          </p>
          <button type="button" onClick={onClose} className="secondary-button">Lanjut Jelajah Menu</button>
          <button type="button" onClick={onCheckout} className="primary-button" disabled={selectedItems.length === 0}>Lanjut Checkout <span aria-hidden="true">→</span></button>
        </div>
      </div>
    </dialog>
  );
}
