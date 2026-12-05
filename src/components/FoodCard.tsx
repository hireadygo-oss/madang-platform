import { useState } from "react";
import { formatRupiah, menuItems } from "@/lib/catalog";
import { Icon } from "./Icon";

export function FoodCard({
  item,
  quantity,
  onAdd,
}: {
  item: (typeof menuItems)[number];
  quantity: number;
  onAdd: () => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <article className="food-card">
      <div className="food-photo">
        {imageFailed ? (
          <span className="photo-placeholder">
            <Icon name="bowl" />
            Foto menu belum tersedia
          </span>
        ) : (
          <img
            src={item.image}
            alt={item.name}
            width="477"
            height="264"
            onError={() => setImageFailed(true)}
          />
        )}
      </div>
      <div className="food-card-body">
        <p className="food-type">{item.category}</p>
        <h3>{item.name}</h3>
        <strong className="food-price">
          {formatRupiah(item.price)} <span>/ porsi</span>
        </strong>
        <p className="food-description">{item.description}</p>
        <div className="food-card-bottom">
          <span className="food-kitchen">
            <Icon name="store" />
            Dapur Mba Yuna
          </span>
          <button
            type="button"
            className="add-button"
            onClick={onAdd}
            aria-label={`Tambahkan ${item.name} ke keranjang simulasi`}
          >
            <Icon name="plus" />
            <span>Tambah</span>
          </button>
        </div>
        {quantity > 0 && (
          <p className="food-quantity">{quantity} di keranjang</p>
        )}
      </div>
    </article>
  );
}
