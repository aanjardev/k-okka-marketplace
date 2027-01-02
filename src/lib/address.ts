export type Region = { code: string; name: string };
export type ShippingAddress = {
  label: string;
  recipient: string;
  phone: string;
  village: string;
  region: string;
  detail: string;
  postal: string | null;
  notes: string;
};
export function complete(a: ShippingAddress) {
  return !!(
    a.recipient &&
    a.phone &&
    a.village &&
    a.region &&
    a.postal &&
    a.detail
  );
}
export function shippingText(a: ShippingAddress) {
  return [
    a.recipient,
    a.phone,
    a.detail,
    a.region,
    a.postal && "Kode pos " + a.postal,
    a.notes && "Catatan kurir: " + a.notes,
  ]
    .filter(Boolean)
    .join(" · ");
}
