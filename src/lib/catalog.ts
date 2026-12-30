export const merchants = [
  {
    name: "K-OkkA Official",
    initials: "KO",
    city: "Jakarta Barat",
    line: "Bolu pisang dan camilan",
    followers: "18,4 rb",
    official: true,
  },
  {
    name: "Bolu Pisang Bali",
    initials: "BP",
    city: "Denpasar",
    line: "Oleh-oleh khas Bali",
    followers: "12,6 rb",
    official: true,
  },
  {
    name: "K-OkkA Grosir",
    initials: "KG",
    city: "Tangerang",
    line: "Paket belanja grosir",
    followers: "9,3 rb",
    official: true,
  },
  {
    name: "Rumah Bolu",
    initials: "RB",
    city: "Bandung",
    line: "Paket sarapan dan hampers",
    followers: "6,2 rb",
    official: false,
  },
];
export const products = [
  {
    name: "Bolu Pisang Cokelat Original",
    image: "original",
    price: 24000,
    sold: 128,
    units: 1,
    merchant: 0,
    label: "Bebas Ongkir",
  },
  {
    name: "Bolu Pisang Cokelat Duo",
    image: "cokelat",
    price: 46000,
    sold: 96,
    units: 2,
    merchant: 1,
    label: "Ready Stock",
  },
  {
    name: "Paket Sarapan · 3 Bungkus",
    image: "sarapan",
    price: 66000,
    sold: 84,
    units: 3,
    merchant: 3,
    label: "Cashback Extra",
  },
  {
    name: "Paket Keluarga · 5 Bungkus",
    image: "piknik",
    price: 110000,
    sold: 72,
    units: 5,
    merchant: 0,
    label: "Diskon 20%",
  },
  {
    name: "Paket Hemat · 4 Bungkus",
    image: "pisang",
    price: 88000,
    sold: 62,
    units: 4,
    merchant: 0,
    label: "Original",
  },
  {
    name: "Paket Grosir · 10 Bungkus",
    image: "promo",
    price: 200000,
    sold: 48,
    units: 10,
    merchant: 2,
    label: "Bebas Ongkir",
  },
  {
    name: "Paket Piknik Bolu Pisang · 6 Bungkus",
    image: "paket-piknik",
    photo: "piknik",
    price: 132000,
    sold: 165,
    units: 6,
    merchant: 3,
    label: "Terlaris",
  },
  {
    name: "Paket Oleh-oleh Bali · 8 Bungkus",
    image: "oleh-oleh",
    photo: "pisang",
    price: 168000,
    sold: 45,
    units: 8,
    merchant: 1,
    label: "Bebas Ongkir",
  },
  {
    name: "Paket Arisan Bolu Pisang · 12 Bungkus",
    image: "arisan",
    photo: "sarapan",
    price: 240000,
    sold: 37,
    units: 12,
    merchant: 3,
    label: "Ready Stock",
  },
  {
    name: "Paket Grosir Bolu Cokelat · 20 Bungkus",
    image: "grosir",
    photo: "promo",
    price: 390000,
    sold: 59,
    units: 20,
    merchant: 2,
    label: "Diskon 20%",
  },
].map((p) => ({
  ...p,
  photo: p.photo ?? p.image,
  store: merchants[p.merchant],
}));
export type Product = (typeof products)[number];
export const rupiah = (price: number) => "Rp " + price.toLocaleString("id-ID");

export const categoryNames = [
  "Bolu Pisang",
  "Paket Duo",
  "Paket Sarapan",
  "Paket Keluarga",
  "Paket Hemat",
  "Grosir",
];
export function slugify(name: string) {
  return name.toLowerCase().replaceAll(" ", "-");
}
export function inCategory(p: Product, i: number) {
  return [
    p.units === 1,
    p.units === 2,
    p.units === 3,
    [5, 6, 8].includes(p.units),
    p.units === 4,
    p.units >= 10,
  ][i];
}
