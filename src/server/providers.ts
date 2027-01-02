import { z } from "zod";
import { check, db, serial } from "./db";

export const sandbox =
  process.env.MARKET_MODE === "sandbox" &&
  !!process.env.MIDTRANS_SERVER_KEY?.startsWith("SB-Mid-server-") &&
  !!process.env.BITESHIP_API_KEY;
export async function rates(
  origin: string,
  destination: string,
  weight: number,
) {
  check(
    sandbox && /^\d{5}$/.test(origin) && /^\d{5}$/.test(destination),
    "Lengkapi kode pos toko dan penerima.",
    400,
  );
  const res = await fetch("https://api.biteship.com/v1/rates/couriers", {
    method: "POST",
    headers: {
      Authorization: process.env.BITESHIP_API_KEY!,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      origin_postal_code: Number(origin),
      destination_postal_code: Number(destination),
      couriers: "jne,jnt,sicepat",
      items: [{ name: "Paket", value: 10000, weight, quantity: 1 }],
    }),
    signal: AbortSignal.timeout(5000),
  });
  check(res.ok, "Tidak dapat mengambil tarif kurir.", 502);
  const { pricing } = z
    .object({
      pricing: z.array(
        z.object({
          courier_code: z.string(),
          courier_service_code: z.string(),
          price: z.number().int().positive(),
        }),
      ),
    })
    .parse(await res.json());
  return pricing.map((p) => ({
    shipping: p.courier_code + " / " + p.courier_service_code,
    fee: p.price,
  }));
}
const headers = () => ({
  Authorization:
    "Basic " +
    Buffer.from(process.env.MIDTRANS_SERVER_KEY + ":").toString("base64"),
  "Content-Type": "application/json",
  Accept: "application/json",
});
export async function snap(id: string, userId: string) {
  check(sandbox);
  const { canBuy } = await import("./trade");
  const attempt = await db.payment.findFirstOrThrow({
    where: {
      checkoutId: id,
      external: true,
      status: "PENDING",
      checkout: {
        userId,
        orders: { every: { store: canBuy(userId) } },
        status: "PENDING",
        expiresAt: { gt: new Date() },
      },
    },
    include: { checkout: true },
  });
  if (attempt.redirect) return attempt.redirect;
  const seconds = Math.floor(
    (attempt.checkout.expiresAt.getTime() - Date.now()) / 1000,
  );
  check(seconds >= 60, "Waktu pembayaran hampir habis", 409);
  const res = await fetch(
    "https://app.sandbox.midtrans.com/snap/v1/transactions",
    {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({
        transaction_details: {
          order_id: attempt.id,
          gross_amount: attempt.amount,
        },
        expiry: { unit: "minutes", duration: Math.floor(seconds / 60) },
        callbacks: { finish: process.env.BETTER_AUTH_URL + "/payment/" + id },
      }),
      signal: AbortSignal.timeout(10000),
    },
  );
  check(res.ok, "Gagal membuat sesi pembayaran", 502);
  const { redirect_url } = await res.json();
  check(new URL(redirect_url).origin === "https://app.sandbox.midtrans.com");
  await db.payment.update({
    where: { id: attempt.id },
    data: { redirect: redirect_url },
  });
  return redirect_url as string;
}
export async function reconcileSandbox(id: string) {
  check(sandbox);
  const attempt = await db.payment.findUniqueOrThrow({
    where: { id, external: true },
    include: { checkout: true },
  });
  if (attempt.status !== "PENDING") return;
  const res = await fetch(
    "https://api.sandbox.midtrans.com/v2/" + encodeURIComponent(id) + "/status",
    {
      headers: headers(),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    },
  );
  check(res.ok, "Status gateway tidak tersedia", 502);
  const data = await res.json();
  check(
    data.order_id === id &&
      Number(data.gross_amount) === attempt.amount &&
      data.currency === "IDR",
  );
  const state = data.transaction_status;
  const paid =
    state === "settlement" ||
    (state === "capture" && data.fraud_status === "accept");
  if (!paid && !["cancel", "deny", "expire", "failure"].includes(state)) return;
  const { payment } = await import("./trade");
  await serial(async (tx) => {
    const pending = await tx.payment.findUnique({
      where: { id, status: "PENDING" },
    });
    if (pending)
      await payment(
        tx,
        attempt.checkoutId,
        attempt.checkout.userId,
        paid ? "PAID" : "FAILED",
      );
  });
}
