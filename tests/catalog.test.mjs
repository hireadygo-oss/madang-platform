import test from "node:test";
import assert from "node:assert/strict";
import { menuItems, filterMenuItems, formatRupiah, cartTotal } from "../src/lib/catalog.js";

test("finds the original three rice / meal offerings", () => {
  assert.deepEqual(filterMenuItems(menuItems,"Makanan Berat").map(i=>i.id),["nasi-uduk","nasi-kuning","lontong-sayur"]);
});
test("category and keyword filter work together", () => {
  assert.deepEqual(filterMenuItems(menuItems,"Add-On","balado").map(i=>i.id),["telur-balado"]);
  assert.equal(filterMenuItems(menuItems,"Gorengan","nasi").length,0);
});
test("search is case-insensitive and whitespace tolerant", () => {
  assert.equal(filterMenuItems(menuItems,"Semua","  KUNING ").length,1);
});
test("currency and prototype cart totals are correct", () => {
  assert.equal(formatRupiah(8000),"Rp 8.000");
  assert.equal(cartTotal(menuItems,{"nasi-uduk":2,"perkedel":1}),18000);
  assert.equal(cartTotal(menuItems,{}),0);
});
