/**
 * MADANG menu data for a frontend-only prototype.
 * Prices reflect the readable examples in the original Figma export.
 * Placeholder emoji art must be replaced with approved product photos.
 * @typedef {"Makanan Berat" | "Add-On" | "Gorengan"} MenuCategory
 * @typedef {{id:string,name:string,category:MenuCategory,price:number,description:string,emoji:string,accent:string}} MenuItem
 */

/** @type {MenuItem[]} */
export const menuItems = [
  { id:"nasi-uduk",name:"Nasi Uduk Original",category:"Makanan Berat",price:8000,description:"Nasi uduk gurih khas dapur rumah.",emoji:"🍚",accent:"rice" },
  { id:"nasi-kuning",name:"Nasi Kuning Original",category:"Makanan Berat",price:8000,description:"Nasi kuning hangat untuk mulai hari.",emoji:"🍛",accent:"yellow" },
  { id:"lontong-sayur",name:"Lontong Sayur Original",category:"Makanan Berat",price:8000,description:"Lontong lembut dengan kuah sayur.",emoji:"🥘",accent:"soup" },
  { id:"telur-balado",name:"Telur Balado",category:"Add-On",price:5000,description:"Telur dengan sambal balado.",emoji:"🥚",accent:"red" },
  { id:"perkedel",name:"Perkedel",category:"Gorengan",price:2000,description:"Perkedel kentang pelengkap sarapan.",emoji:"🥔",accent:"gold" }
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
    const matchingQuery = !q || `${item.name} ${item.description} ${item.category}`.toLocaleLowerCase("id-ID").includes(q);
    return matchingCategory && matchingQuery;
  });
}

export function cartTotal(items, quantities) {
  return items.reduce((sum, item) => sum + item.price * (quantities[item.id] || 0), 0);
}
