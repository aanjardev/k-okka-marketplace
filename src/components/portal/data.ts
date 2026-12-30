import { products } from "@/lib/catalog";
import { useDemo } from "@/lib/demo";
export type Item = {
  id: string;
  name: string;
  price: number;
  merchant: number;
  photo: string;
  state: string;
  fields: Record<string, string>;
  variants: string[];
};
export function useItems() {
  return useDemo<Item[]>(
    "items",
    products.map((p) => ({
      id: p.image,
      name: p.name,
      price: p.price,
      merchant: p.merchant,
      photo: p.photo,
      state: "Aktif",
      fields: {},
      variants: [p.units + " bungkus"],
    })),
  );
}
export function useAudit() {
  const [logs, save] = useDemo<string[]>("logs", []);
  return {
    logs,
    log: (text: string) =>
      save((old) =>
        [new Date().toLocaleString("id-ID") + " · " + text, ...old].slice(
          0,
          100,
        ),
      ),
  };
}
