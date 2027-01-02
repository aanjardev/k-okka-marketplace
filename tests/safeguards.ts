import "dotenv/config";
import assert from "node:assert/strict";
import { db, local, serial, Problem } from "../src/server/db";
import { mutate, snapshot } from "../src/server/market";
import { sweep } from "../src/server/trade";
import { totals } from "../src/lib/settlement";

const rollback = new Error("Rollback audit");
async function test() {
  assert(local);
  try {
    await serial(async (tx) => {
      const email = crypto.randomUUID() + "@example.test";
      const buyer = crypto.randomUUID();
      await tx.user.create({
        data: { id: buyer, email, emailVerified: true, name: "Uji transaksi" },
      });
      const uid = async (name: string) =>
        (
          await tx.user.findUniqueOrThrow({
            where: { email: name + "@example.test" },
          })
        ).id;
      const seller = await uid("seller1"),
        admin = await uid("admin");
      const storeId = "k-okka-official";
      const action = (user: string, action: string, params: object) =>
        mutate(tx, user, { action, ...params });
      const step = (user: string, id: string, step: string, extra = {}) =>
        action(user, "order", { id, step, ...extra });
      const rejected = (promise: Promise<unknown>) =>
        assert.rejects(promise, (e) => e instanceof Problem);
      const order = (id: string) =>
        tx.storeOrder.findUniqueOrThrow({
          where: { id },
          include: { issue: true },
        });
      const shown = async (id: string) =>
        (await snapshot(seller, tx)).orders.find((o) => o.id === id);
      const age = (id: string) =>
        tx.storeOrder.update({
          where: { id },
          data: { updatedAt: new Date(0) },
        });
      const contact = {
        label: "Rumah",
        recipient: "Uji Penerima",
        phone: "+62 812-0000-0000",
        village: "31.73.05.1001",
      };
      await action(buyer, "address", {
        ...contact,
        detail: "Alamat pengujian",
        postal: "12345",
      });
      await action(buyer, "address", {
        ...contact,
        main: true,
        detail: "Alamat kedua",
        postal: "12346",
      });
      const addresses = (await snapshot(buyer, tx)).user!.addresses;
      assert.equal(addresses[0].detail, "Alamat kedua");
      assert.equal(addresses[1].phone, "081200000000");
      assert.match(addresses[1].region, /Kebon Jeruk/);
      const ref = { id: addresses[0].id, version: addresses[0].version };
      await rejected(action(seller, "removeAddress", ref));
      await rejected(action(seller, "primaryAddress", ref));
      await rejected(action(buyer, "removeAddress", { ...ref, version: 100 }));
      await action(buyer, "removeAddress", ref);
      const address = (await snapshot(buyer, tx)).user!.addresses[0];
      assert(address.main);
      const buy = async (paid = true) => {
        const checkoutId = (await action(buyer, "checkout", {
          address: address.id,
          items: ["original"],
          directQty: 1,
          expected: 36000,
          requestKey: crypto.randomUUID(),
          delivery: {
            [storeId]: { shipping: "Reguler", notes: "Uji", voucher: "" },
          },
        })) as string;
        if (paid)
          await action(buyer, "payment", { id: checkoutId, result: "PAID" });
        return (await tx.storeOrder.findFirstOrThrow({ where: { checkoutId } }))
          .id;
      };
      const cart = { id: "original", qty: 2 };
      await action(buyer, "cart", cart);
      await action(seller, "staff", { email });
      await rejected(action(buyer, "cart", cart));
      await rejected(buy());
      await rejected(
        action(buyer, "checkout", {
          address: address.id,
          items: ["original"],
          expected: 60000,
          requestKey: crypto.randomUUID(),
          delivery: {
            [storeId]: { shipping: "Reguler", notes: "", voucher: "" },
          },
        }),
      );
      await action(seller, "staff", { id: buyer });
      const suspend = (suspended: boolean) =>
        action(admin, "suspend", { id: seller, suspended });
      await suspend(true);
      assert(
        !(await snapshot(undefined, tx)).stores.some((s) => s.id === storeId),
      );
      await rejected(action(buyer, "cart", cart));
      await rejected(buy());
      await suspend(false);
      const expired = await buy(false);
      await tx.checkout.update({
        where: { id: (await order(expired)).checkoutId },
        data: { expiresAt: new Date(0) },
      });
      await sweep(tx);
      assert.equal(await shown(expired), undefined);
      const id = await buy();
      assert.equal((await snapshot(buyer, tx)).user!.carts[0].qty, 2);
      assert((await shown(id))!.checkout.address.includes("12345"));
      const edit = {
        ...contact,
        id: address.id,
        version: address.version,
        detail: "Alamat perubahan",
        postal: "56789",
      };
      await action(buyer, "address", edit);
      await rejected(action(buyer, "address", edit));
      assert.equal(
        (await snapshot(buyer, tx)).user!.addresses[0].postal,
        "56789",
      );
      assert((await shown(id))!.checkout.address.includes("12345"));
      await rejected(action(seller, "staff", { email }));
      await step(seller, id, "PROCESSING");
      await step(buyer, id, "complaint", { text: "Barang belum sesuai" });
      await age(id);
      await sweep(tx);
      assert.equal((await order(id)).status, "PROCESSING");
      await step(admin, id, "resolve", { refund: 30000 });
      const partial = await order(id);
      assert.equal(partial.net, 0);
      assert.equal(partial.commission, 0);
      assert.deepEqual(totals(partial), {
        refund: 30000,
        retained: 6000,
        shipping: 6000,
        subsidy: 0,
      });
      await step(seller, id, "PACKED");
      await step(seller, id, "SHIPPED", { text: "TEST01" });
      await age(id);
      await sweep(tx);
      await sweep(tx);
      assert((await order(id)).escalatedAt);
      await rejected(
        step(seller, id, "confirmDelivery", { text: "Hasil pemeriksaan" }),
      );
      await step(admin, id, "confirmDelivery", {
        text: "Bukti terima diperiksa",
      });
      await age(id);
      await sweep(tx);
      await sweep(tx);
      assert.equal((await order(id)).status, "DONE");
      assert.equal(
        (
          await tx.ledger.findUniqueOrThrow({
            where: { reference: "sale:" + id },
          })
        ).amount,
        0,
      );
      assert(!(await shown(id))!.checkout.address.includes("12345"));
      const stock = async () =>
        (await tx.variant.findUniqueOrThrow({ where: { id: "original" } }))
          .stock;
      const before = await stock();
      for (const state of ["PROCESSING", "PACKED", "SHIPPED"]) {
        const testId = await buy();
        await step(seller, testId, "PROCESSING");
        if (state !== "PROCESSING") await step(seller, testId, "PACKED");
        if (state === "SHIPPED")
          await step(seller, testId, "SHIPPED", { text: "RESI" });
        await age(testId);
        await sweep(tx);
        await sweep(tx);
        if (state === "SHIPPED")
          await step(admin, testId, "lost", {
            text: "Kurir menyatakan hilang",
          });
        assert.equal(
          (await order(testId)).status,
          state === "SHIPPED" ? "REFUNDED" : "CANCELLED",
        );
        assert.equal(await stock(), before - (state === "SHIPPED" ? 1 : 0));
      }
      throw rollback;
    });
  } catch (e) {
    if (e !== rollback) throw e;
  }
  console.log(
    "Lulus: akses staf, suspend, privasi, beli langsung, alamat, refund, tenggat, sengketa dan saldo",
  );
}
test().finally(() => db.$disconnect());
