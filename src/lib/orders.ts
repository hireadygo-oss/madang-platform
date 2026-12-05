import { createHash, randomBytes, randomInt } from "node:crypto";
import { z } from "zod";
import { menuItems } from "./catalog.js";

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  whatsapp: z.string().trim().regex(/^\+?[0-9\s-]{9,20}$/).transform(v => v.replace(/[\s-]/g, "")),
  pickupLocation: z.string().trim().min(2).max(160),
  note: z.string().trim().max(500).default(""),
  paymentMethod: z.enum(["mock_qris", "cash"]),
  items: z.array(z.object({ menuId: z.string().min(1), quantity: z.number().int().min(1).max(30), addons: z.array(z.string().min(1)).max(8).default([]) })).min(1).max(20),
});
export type CreateOrderInput = z.infer<typeof createOrderSchema>;

const addons = [{ id: "extra-egg", name: "Telur tambahan", price: 5000 }, { id: "extra-perkedel", name: "Perkedel tambahan", price: 2000 }];
export function priceOrder(input: CreateOrderInput) {
  const lines = input.items.map(line => {
    const menu = menuItems.find(item => item.id === line.menuId);
    if (!menu) throw new Error(`Menu tidak dikenali: ${line.menuId}`);
    const selected = line.addons.map(id => { const addon = addons.find(a => a.id === id); if (!addon) throw new Error(`Add-on tidak dikenali: ${id}`); return addon; });
    const unit = menu.price + selected.reduce((sum, addon) => sum + addon.price, 0);
    return { menu_id: menu.id, menu_name: menu.name, unit_price_idr: unit, quantity: line.quantity, addons: selected, line_total_idr: unit * line.quantity };
  });
  const subtotal = lines.reduce((sum, line) => sum + line.line_total_idr, 0);
  if (!Number.isSafeInteger(subtotal) || subtotal <= 0) throw new Error("Total pesanan tidak valid.");
  return { lines, subtotal };
}
export const orderNumber = (now = new Date()) => `MDG-${now.toISOString().slice(2,10).replaceAll("-","")}-${randomInt(100000, 999999)}`;
export const trackingToken = () => randomBytes(32).toString("base64url");
export const trackingHash = (token: string) => createHash("sha256").update(token).digest("hex");
export const allowedTransitions = { pending_confirmation: "processing", processing: "ready_for_pickup", ready_for_pickup: "completed" } as const;
