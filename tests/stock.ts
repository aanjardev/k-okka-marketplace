import "dotenv/config";
import { strict as assert } from "node:assert";
import { db, serial, local } from "../src/server/db";
import { place, sweep } from "../src/server/trade";
async function race() {
  assert(local);
  const users = await db.user.findMany({
    where: { email: { in: ["seller2@example.test", "seller3@example.test"] } },
  });
  assert.equal(users.length, 2);
  const id = crypto.randomUUID();
  const product = await db.product.create({
    data: {
      id,
      name: "Stok uji",
      categoryId: "bolu-pisang",
      storeId: "k-okka-official",
      photo: "original",
      description: "Test",
      active: true,
      variants: { create: { id, name: "Test", stock: 1, price: 20000 } },
    },
  });
  const addresses = await Promise.all(
    users.map((u) =>
      db.address.create({
        data: {
          detail: "Lokasi uji " + id,
          userId: u.id,
          recipient: "Uji stok",
          phone: "081200000000",
          village: "31.73.05.1001",
          region: "Kebon Jeruk",
          postal: "11530",
        },
      }),
    ),
  );
  try {
    await db.cartItem.createMany({
      data: users.map((u) => ({ variantId: id, userId: u.id, qty: 1 })),
    });
    const results = await Promise.allSettled(
      users.map((u, i) =>
        serial((tx) =>
          place(tx, u, {
            requestKey: id,
            items: [id],
            address: addresses[i].id,
            expected: 32000,
            delivery: {
              "k-okka-official": {
                shipping: "Reguler",
                voucher: "",
                notes: "",
              },
            },
          }),
        ),
      ),
    );
    assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
    assert.equal(
      (await db.variant.findUniqueOrThrow({ where: { id } })).stock,
      0,
    );
    await db.checkout.updateMany({
      where: { requestKey: id },
      data: { expiresAt: new Date(0) },
    });
    await serial(sweep);
    await serial(sweep);
    assert.equal(
      (await db.variant.findUniqueOrThrow({ where: { id } })).stock,
      1,
    );
    console.log(
      "Lulus: dua checkout bersamaan, satu stok terakhir, reservasi kedaluwarsa dilepas tepat sekali",
    );
  } finally {
    await db.$transaction(async (tx) => {
      const orders = await tx.storeOrder.findMany({
        where: { checkout: { requestKey: id } },
      });
      for (const o of orders) {
        await tx.notice.deleteMany({ where: { href: { endsWith: o.id } } });
        await tx.orderEvent.deleteMany({ where: { orderId: o.id } });
        await tx.orderLine.deleteMany({ where: { orderId: o.id } });
        await tx.storeOrder.delete({ where: { id: o.id } });
      }
      await tx.payment.deleteMany({ where: { checkout: { requestKey: id } } });
      await tx.checkout.deleteMany({ where: { requestKey: id } });
      await tx.cartItem.deleteMany({ where: { variantId: id } });
      await tx.movement.deleteMany({ where: { variantId: id } });
      await tx.variant.delete({ where: { id } });
      await tx.product.delete({ where: { id: product.id } });
      await tx.address.deleteMany({
        where: { id: { in: addresses.map((a) => a.id) } },
      });
    });
  }
}
race().finally(() => db.$disconnect());
