/**
 * MADANG menu data for a frontend-only prototype.
 * Prices reflect the readable examples in the original Figma export.
 * Photo crops are exported from the official MADANG Copy Figma file.
 * @typedef {"Makanan Berat" | "Add-On" | "Gorengan"} MenuCategory
 * @typedef {{id:string,name:string,category:MenuCategory,price:number,description:string,image:string}} MenuItem
 */

/** @type {MenuItem[]} */
export const menuItems = [
  {
    id: "nasi-uduk",
    name: "Nasi Uduk Original",
    category: "Makanan Berat",
    price: 8000,
    description: "Nasi uduk gurih khas dapur rumah.",
    image: "/menu/nasi-uduk.png",
  },
  {
    id: "nasi-kuning",
    name: "Nasi Kuning Original",
    category: "Makanan Berat",
    price: 8000,
    description: "Nasi kuning hangat untuk mulai hari.",
    image: "/menu/nasi-kuning.png",
  },
  {
    id: "lontong-sayur",
    name: "Lontong Sayur Original",
    category: "Makanan Berat",
    price: 8000,
    description: "Lontong lembut dengan kuah sayur.",
    image: "/menu/lontong-sayur.png",
  },
  {
    id: "telur-balado",
    name: "Telur Balado",
    category: "Add-On",
    price: 5000,
    description: "Telur dengan sambal balado.",
    image: "/menu/telur-balado.png",
  },
  {
    id: "perkedel",
    name: "Perkedel",
    category: "Gorengan",
    price: 2000,
    description: "Perkedel kentang pelengkap sarapan.",
    image: "/menu/perkedel.png",
  },
];

export const categories = ["Semua", "Makanan Berat", "Add-On", "Gorengan"];

export function formatRupiah(amount) {
  return "Rp " + new Intl.NumberFormat("id-ID").format(amount);
}

/**
 * @param {MenuItem[]} items
 * @param {string} category
 * @param {string} search
 * @returns {MenuItem[]}
 */
export function filterMenuItems(items, category = "Semua", search = "") {
  const q = search.trim().toLocaleLowerCase("id-ID");
  return items.filter((item) => {
    const matchingCategory = category === "Semua" || item.category === category;
    const matchingQuery =
      !q ||
      `${item.name} ${item.description} ${item.category}`
        .toLocaleLowerCase("id-ID")
        .includes(q);
    return matchingCategory && matchingQuery;
  });
}

export function cartTotal(items, quantities) {
  return items.reduce(
    (sum, item) => sum + item.price * (quantities[item.id] || 0),
    0,
  );
}
