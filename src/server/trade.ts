import { unitPrice } from "../lib/pricing";
import { validatePhoto } from "./media";
import { rates, sandbox } from "./providers";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { OrderState, User, Store } from "@prisma/client";
import { check, local, type Tx } from "./db";
const key = z.string().min(1).max(100);
const checkout = z.object({
  requestKey: key,
  address: key,
  expected: z.number().int().positive(),
  items: z.array(key).min(1).max(100),
  delivery: z.record(
    key,
    z.object({
      shipping: key,
      notes: z.string().max(180),
      voucher: z.string().max(32),
    }),
  ),
});
export const code = (prefix: string) =>
  prefix + "-" + randomUUID().replaceAll("-", "").slice(0, 16).toUpperCase();
export async function notify(
  tx: Tx,
  userId: string,
  title: string,
  href: string,
) {
  if (
    !(
      await tx.user.findUnique({
        where: { id: userId },
        select: { alerts: true },
      })
    )?.alerts
  )
    return;
  await tx.notice.create({ data: { userId, title, href } });
}
export async function place(tx: Tx, user: User, input: unknown) {
  check(local || sandbox, "Kurir produksi belum dikonfigurasi.", 503);
  const data = checkout.parse(input);
  const userId = user.id;
  const previous = await tx.checkout.findUnique({
    where: { userId_requestKey: { userId, requestKey: data.requestKey } },
  });
  if (previous) return previous.id;
  const address = await tx.address.findFirst({
    where: { userId, id: data.address },
  });
  check(address, "Lengkapi alamat pengiriman", 400);
  const cart = await tx.cartItem.findMany({
    where: { userId, variantId: { in: data.items } },
    include: {
      variant: { include: { product: { include: { store: true } } } },
    },
    orderBy: { variantId: "asc" },
  });
  check(
    cart.length === data.items.length,
    "Keranjang berubah. Periksa kembali.",
    409,
  );
  const groups = new Map<string, typeof cart>();
  for (const item of cart) {
    const p = item.variant.product;
    check(
      p.active &&
        !p.blocked &&
        !p.store.vacation &&
        p.store.state === "ACTIVE" &&
        p.store.ownerId !== userId,
      "Produk tidak tersedia atau milik toko sendiri",
      409,
    );
    const reserved = await tx.variant.updateMany({
      where: { id: item.variantId, stock: { gte: item.qty } },
      data: { stock: { decrement: item.qty } },
    });
    check(reserved.count, "Stok tidak mencukupi", 409);
    groups.set(p.storeId, [...(groups.get(p.storeId) ?? []), item]);
  }
  const id = code("KO");
  const now = new Date();
  let total = 0;
  const orders = [];
  for (const [storeId, items] of groups) {
    const d = data.delivery[storeId];
    check(d, "Pilih kurir untuk setiap toko", 400);
    const lines = items.map(({ variant: v, qty }) => ({
      variantId: v.id,
      title: v.product.name + " · " + v.name,
      qty,
      price: unitPrice(
        v,
        v.product.start &&
          v.product.end &&
          v.product.start <= now &&
          v.product.end > now
          ? v.product.sale
          : 0,
        qty,
      ),
    }));
    const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
    const weight = items.reduce(
      (n, i) => n + i.qty * i.variant.product.weight,
      0,
    );
    const fee = sandbox
      ? (
          await rates(
            items[0].variant.product.store.postal ?? "",
            address.postal ?? "",
            weight,
          )
        ).find((r) => r.shipping === d.shipping)?.fee
      : Math.ceil(weight / 1000) *
        (z.enum(["Reguler", "Ekspres"]).parse(d.shipping) === "Reguler"
          ? 12000
          : 24000);
    check(fee, "Tarif berubah, cek kembali ongkir", 409);
    let discount = 0,
      sellerDiscount = 0;
    if (d.voucher) {
      const v = await tx.voucher.findUnique({ where: { code: d.voucher } });
      check(
        v &&
          v.active &&
          v.quota > 0 &&
          v.expiresAt > new Date() &&
          (!v.storeId || v.storeId === storeId) &&
          v.minimum <= subtotal,
        "Voucher tidak berlaku atau kuota habis",
        409,
      );
      await tx.voucher.update({
        where: { code: v.code },
        data: { quota: { decrement: 1 } },
      });
      discount = Math.floor((subtotal * v.discount) / 100);
      if (v.storeId) sellerDiscount = discount;
    }
    const commission = Math.floor(
      ((subtotal - sellerDiscount) *
        items[0].variant.product.store.commission) /
        100,
    );
    const amount = subtotal + fee - discount;
    total += amount;
    orders.push({
      id: code("ORD"),
      storeId,
      shipping: d.shipping,
      notes: d.notes,
      commission,
      discount,
      voucher: d.voucher || null,
      amount,
      fee,
      net: subtotal - sellerDiscount - commission,
      lines: { create: lines },
      events: { create: { status: "WAITING" as const } },
    });
  }
  check(
    total === data.expected && total <= 2000000000,
    "Total berubah. Periksa ulang pesanan.",
    409,
  );
  await tx.checkout.create({
    data: {
      id,
      address: address.detail,
      userId,
      requestKey: data.requestKey,
      total,
      expiresAt: new Date(Date.now() + 900000),
      orders: { create: orders },
      payments: {
        create: { id: code("PAY"), external: sandbox, amount: total },
      },
    },
  });
  await tx.movement.createMany({
    data: cart.map((c) => ({
      variantId: c.variantId,
      delta: -c.qty,
      reason: id,
    })),
  });
  await tx.cartItem.deleteMany({
    where: { userId, variantId: { in: data.items } },
  });
  return id;
}
async function release(tx: Tx, id: string) {
  const order = await tx.storeOrder.findUniqueOrThrow({
    where: { id },
    include: { lines: true },
  });
  for (const line of order.lines) {
    await tx.variant.update({
      where: { id: line.variantId },
      data: {
        stock: { increment: line.qty },
        movements: { create: { delta: line.qty, reason: "Batal " + id } },
      },
    });
  }
  if (order.voucher)
    await tx.voucher.update({
      where: { code: order.voucher },
      data: { quota: { increment: 1 } },
    });
}
async function transition(
  tx: Tx,
  id: string,
  status: OrderState,
  tracking?: string,
) {
  const o = await tx.storeOrder.update({
    where: { id },
    data: { status, tracking, events: { create: { status } } },
    include: { store: true, checkout: true },
  });
  if (status === "CANCELLED") await release(tx, id);
  if (status === "DONE") {
    await tx.ledger.create({
      data: {
        orderId: id,
        reference: "sale:" + id,
        storeId: o.storeId,
        amount: o.net,
      },
    });
  }
  await notify(tx, o.checkout.userId, id + " · " + status, "/orders/" + id);
  if (status !== "CANCELLED" || o.checkout.status !== "EXPIRED")
    await notify(
      tx,
      o.store.ownerId,
      id + " · " + status,
      "/seller/orders/" + id,
    );
}
export async function payment(
  tx: Tx,
  id: string,
  userId: string,
  result: "PAID" | "FAILED" | "RETRY" | "EXPIRED",
) {
  const c = await tx.checkout.findFirst({
    where: { id, userId },
    include: { orders: true, payments: { where: { status: "PENDING" } } },
  });
  check(c);
  if (c.status === result) return;
  check(
    c.status === "PENDING" || c.status === "FAILED",
    "Transaksi telah berakhir",
    409,
  );
  if (
    c.expiresAt <= new Date() &&
    !(result === "PAID" && c.payments[0]?.external)
  )
    result = "EXPIRED";
  else check(result !== "EXPIRED");
  if (result === "RETRY") {
    check(c.status === "FAILED");
    await tx.checkout.update({
      where: { id },
      data: {
        status: "PENDING",
        payments: {
          create: { id: code("PAY"), external: sandbox, amount: c.total },
        },
      },
    });
    return;
  }
  check(
    c.payments.length === 1 || result === "EXPIRED",
    "Coba ulang pembayaran",
    409,
  );
  await tx.payment.updateMany({
    where: { checkoutId: id, status: "PENDING" },
    data: { status: result },
  });
  await tx.checkout.update({ where: { id }, data: { status: result } });
  if (result !== "FAILED")
    for (const order of c.orders)
      await transition(tx, order.id, result === "PAID" ? "NEW" : "CANCELLED");
}
async function reconcile(tx: Tx, id: string) {
  const remaining = await tx.storeOrder.count({
    where: { checkoutId: id, status: { notIn: ["CANCELLED", "REFUNDED"] } },
  });
  await tx.checkout.update({
    where: { id },
    data: { status: remaining ? "PARTIAL" : "REFUNDED" },
  });
}
export async function processOrder(
  tx: Tx,
  user: User,
  store: Store | null,
  body: unknown,
) {
  const d = z
    .object({
      id: key,
      step: key,
      photo: z.string().optional(),
      text: z.string().trim().max(1500).default(""),
      line: key.optional(),
      rating: z.number().int().min(1).max(5).optional(),
      refund: z.number().int().min(0).optional(),
    })
    .parse(body);
  const o = await tx.storeOrder.findUnique({
    where: { id: d.id },
    include: { issue: true, checkout: true, lines: true },
  });
  check(o);
  const buyer = o.checkout.userId === user.id,
    seller = store?.id === o.storeId && store.state === "ACTIVE";
  const { id, status, issue } = o;
  if (d.step === "review") {
    check(
      buyer &&
        status === "DONE" &&
        d.line &&
        d.rating &&
        d.text &&
        o.lines.some((l) => l.id === d.line),
    );
    await tx.review.create({
      data: {
        lineId: d.line,
        rating: d.rating,
        text: d.text,
        photo: await validatePhoto(tx, user.id, d.photo, true),
      },
    });
    return;
  }
  if (d.step === "complaint" || d.step === "return") {
    check(
      buyer &&
        !issue &&
        ["PROCESSING", "PACKED", "SHIPPED", "DELIVERED"].includes(status) &&
        d.text,
    );
    await tx.issue.create({
      data: {
        orderId: id,
        detail: d.text,
        type: d.step,
        photo: await validatePhoto(tx, user.id, d.photo, false),
      },
    });
    return;
  }
  if (issue?.status === "OPEN") {
    if (d.step === "reply") {
      check(seller && d.text);
      await tx.issue.update({
        where: { orderId: id },
        data: { reply: d.text },
      });
      return;
    }
    check(
      user.admin &&
        d.step === "resolve" &&
        d.refund !== undefined &&
        d.refund <= o.amount &&
        local,
    );
    const refund = d.refund;
    await tx.issue.update({
      where: { orderId: id },
      data: { refund, status: refund ? "REFUNDED" : "REJECTED" },
    });
    if (refund) {
      if (refund === o.amount) {
        if (status === "PROCESSING" || status === "PACKED")
          await release(tx, id);
        await transition(tx, id, "REFUNDED");
      } else
        await tx.storeOrder.update({
          where: { id },
          data: { net: Math.max(0, o.net - refund) },
        });
      await reconcile(tx, o.checkoutId);
    }
    await notify(
      tx,
      o.checkout.userId,
      "Pengajuan diproses · " + id,
      "/orders/" + id,
    );
    return;
  }
  if (d.step === "CANCELLED") {
    check((buyer || seller || user.admin) && status === "NEW" && local);
    await transition(tx, id, "CANCELLED");
    await reconcile(tx, o.checkoutId);
    return;
  }
  const next: Partial<Record<OrderState, OrderState>> = {
    NEW: "PROCESSING",
    PROCESSING: "PACKED",
    PACKED: "SHIPPED",
    SHIPPED: "DELIVERED",
    DELIVERED: "DONE",
  };
  const to = next[status];
  check(
    to &&
      d.step === to &&
      (to === "DONE" || to === "DELIVERED" ? buyer : seller),
  );
  if (to === "SHIPPED")
    check(
      d.text.length >= 3 && d.text.length <= 60,
      "Masukkan resi pengiriman",
      400,
    );
  await transition(tx, id, to, to === "SHIPPED" ? d.text : undefined);
}
export async function sweep(tx: Tx) {
  const expired = await tx.checkout.findMany({
    where: {
      expiresAt: { lte: new Date() },
      payments: {
        none: { external: true, status: "PENDING", redirect: { not: null } },
      },
      status: { in: ["PENDING", "FAILED"] },
    },
    take: 25,
  });
  for (const c of expired) await payment(tx, c.id, c.userId, "EXPIRED");
  const overdue = await tx.storeOrder.findMany({
    where: {
      status: { in: ["NEW", "DELIVERED"] },
      updatedAt: { lte: new Date(Date.now() - 86400000) },
      NOT: { issue: { is: { status: "OPEN" } } },
    },
    take: 50,
  });
  for (const order of overdue) {
    if (local && order.status === "NEW") {
      await transition(tx, order.id, "CANCELLED");
      await reconcile(tx, order.checkoutId);
    } else if (
      order.status === "DELIVERED" &&
      order.updatedAt.getTime() <= Date.now() - 172800000
    )
      await transition(tx, order.id, "DONE");
  }
}
