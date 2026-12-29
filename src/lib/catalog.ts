export const products = [
  {
    name: "Bolu Pisang Cokelat Original",
    image: "original",
    price: 24000,
    sold: 128,
  },
  { name: "Bolu Pisang Cokelat Duo", image: "cokelat", price: 46000, sold: 96 },
  {
    name: "Paket Sarapan · 3 Bungkus",
    image: "sarapan",
    price: 66000,
    sold: 84,
  },
  {
    name: "Paket Keluarga · 5 Bungkus",
    image: "piknik",
    price: 110000,
    sold: 72,
  },
  { name: "Paket Hemat · 4 Bungkus", image: "pisang", price: 88000, sold: 62 },
  {
    name: "Paket Grosir · 10 Bungkus",
    image: "promo",
    price: 200000,
    sold: 48,
  },
];

export const rupiah = (price: number) => "Rp" + price.toLocaleString("id-ID");
