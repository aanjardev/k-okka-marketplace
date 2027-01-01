"use client";
import { Conversations } from "@/components/conversations";
import { useShop } from "../shop";
export default function Chat() {
  const { chatProduct, products } = useShop();
  return (
    <main className="desk">
      <h1 className="heading">Chat &amp; Pesan</h1>
      <Conversations
        store={products.find((p) => p.id === chatProduct)?.storeId}
      />
    </main>
  );
}
