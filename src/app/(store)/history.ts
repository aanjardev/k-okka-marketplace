"use client";
import type { Order } from "./shop";
import { useDemo } from "@/lib/demo";
export type Receipt = Order & {
  buyer: string;
  fulfillment?: string;
  id: string;
  status: "paid" | "failed" | "pending";
  deadline: number;
  received: boolean;
  review: string;
  issue: string;
};
const sample: Receipt = {
  buyer: "Alex W.",
  id: "KO-1024",
  items: { original: 1, cokelat: 1 },
  address: "Rumah - Jl. Kebon Jeruk No. 14, Jakarta Barat",
  payment: "QRIS",
  shipping: "Reguler",
  fee: 12000,
  discount: 0,
  status: "paid",
  deadline: 0,
  received: false,
  review: "",
  issue: "",
};
export function useHistory() {
  const [orders, save] = useDemo<Receipt[]>("history", [sample]);
  function place(order: Order, buyer: string) {
    const id = "KO-" + (1024 + orders.length);
    const receipt: Receipt = {
      ...order,
      buyer,
      id,
      status: order.payment === "Bayar di Tempat" ? "paid" : "pending",
      deadline: Date.now() + 900000,
      received: false,
      review: "",
      issue: "",
    };
    save([receipt, ...orders]);
    return id;
  }
  function update(id: string, changes: Partial<Receipt>) {
    save((old) => old.map((o) => (o.id === id ? { ...o, ...changes } : o)));
  }
  return { orders, place, update };
}
