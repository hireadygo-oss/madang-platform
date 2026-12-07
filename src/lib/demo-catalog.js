/**
 * Complete catalog for the guest usability demo.
 * Compatibility is explicit: only options listed in compatibleWith appear
 * when customizing a main meal. Items with an empty list remain standalone.
 */

/** @typedef {"Makanan Berat" | "Add-On" | "Gorengan"} DemoMenuCategory */
/** @typedef {{id:string,name:string,category:DemoMenuCategory,price:number,description:string,image:string|null,compatibleWith:string[]}} DemoMenuItem */

const mealIds = ["nasi-uduk", "nasi-kuning", "lontong-sayur"];

/** @type {DemoMenuItem[]} */
export const menuItems = [
  { id: "nasi-uduk", name: "Nasi Uduk Original", category: "Makanan Berat", price: 8000, description: "Nasi uduk gurih khas dapur rumah.", image: "/menu/1.nasi uduk.jpeg", compatibleWith: [] },
  { id: "nasi-kuning", name: "Nasi Kuning Original", category: "Makanan Berat", price: 8000, description: "Nasi kuning hangat untuk mulai hari.", image: "/menu/2.nasi kuning.jpeg", compatibleWith: [] },
  { id: "lontong-sayur", name: "Lontong Sayur Original", category: "Makanan Berat", price: 8000, description: "Lontong lembut dengan kuah sayur.", image: "/menu/7.lontong sayur.jpeg", compatibleWith: [] },
  { id: "telur-balado", name: "Telur Balado", category: "Add-On", price: 5000, description: "Telur dengan sambal balado.", image: "/menu/8.telor balado.jpeg", compatibleWith: mealIds },
  { id: "perkedel", name: "Perkedel", category: "Add-On", price: 2000, description: "Perkedel kentang pelengkap sarapan.", image: "/menu/3.perkedel.jpeg", compatibleWith: mealIds },
  { id: "bihun-goreng", name: "Bihun Goreng", category: "Add-On", price: 3000, description: "Bihun goreng untuk teman makan.", image: "/menu/11.bihun.jpeg", compatibleWith: mealIds },
  { id: "sambal-terasi", name: "Sambal Terasi", category: "Add-On", price: 2000, description: "Sambal terasi sebagai pelengkap.", image: "/menu/9.sambel.jpeg", compatibleWith: mealIds },
  { id: "kerupuk", name: "Kerupuk", category: "Add-On", price: 500, description: "Kerupuk renyah untuk teman makan.", image: "/menu/4.kerupuk.jpeg", compatibleWith: mealIds },
  { id: "sayur-labu", name: "Sayur Labu", category: "Add-On", price: 5000, description: "Sayur labu rumahan.", image: "/menu/5.sayur labu.jpeg", compatibleWith: mealIds },
  { id: "bakwan-sayur", name: "Bakwan Sayur", category: "Gorengan", price: 1500, description: "Bakwan sayur renyah.", image: "/menu/10.bakwan.jpeg", compatibleWith: mealIds },
  { id: "tahu-isi-sayur", name: "Tahu Isi Sayur", category: "Gorengan", price: 1500, description: "Tahu isi sayur hangat.", image: "/menu/12.tahu goreng.jpeg", compatibleWith: mealIds },
  { id: "tempe-goreng", name: "Tempe Goreng", category: "Gorengan", price: 1500, description: "Tempe goreng gurih.", image: "/menu/6.tempe goreng.jpeg", compatibleWith: mealIds },
];

export const categories = ["Semua", "Makanan Berat", "Add-On", "Gorengan"];
export const addOnOptions = menuItems.filter((item) => item.category !== "Makanan Berat");

export function formatRupiah(amount) {
  return "Rp " + new Intl.NumberFormat("id-ID").format(amount);
}

export function filterMenuItems(items, category = "Semua", search = "") {
  const q = search.trim().toLocaleLowerCase("id-ID");
  return items.filter((item) => {
    const matchingCategory = category === "Semua" || item.category === category;
    const matchingQuery = !q || `${item.name} ${item.description} ${item.category}`.toLocaleLowerCase("id-ID").includes(q);
    return matchingCategory && matchingQuery;
  });
}
