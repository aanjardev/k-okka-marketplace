import { regions } from "../src/server/regions";
import "dotenv/config";
import { db, local } from "../src/server/db";
import { auth } from "../src/server/auth";
import {
  products,
  merchants,
  slugify,
  categoryNames,
  inCategory,
} from "../src/lib/catalog";
async function seed() {
  const password = process.env.SEED_PASSWORD;
  if (!local || !password || password.length < 12)
    throw Error("Hanya untuk database lokal. Isi SEED_PASSWORD.");
  async function account(login: string, name: string, admin = false) {
    const email = login + "@example.test";
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) return existing;
    const created = await auth.api.signUpEmail({
      body: { name, email, password: password! },
    });
    return db.user.update({
      where: { id: created.user.id },
      data: { emailVerified: true, admin, superAdmin: admin },
    });
  }
  const root = await account("admin", "Admin K-OkkA", true);
  if (root.admin)
    await db.user.update({
      where: { id: root.id },
      data: { superAdmin: true },
    });
  const buyer = await account("buyer", "Alex");
  if (!(await db.address.count({ where: { userId: buyer.id } }))) {
    const village = "31.73.05.1001";
    await db.address.create({
      data: {
        userId: buyer.id,
        detail: "Jalan Contoh No. 1",
        recipient: buyer.name,
        phone: "081200000000",
        village,
        region: (await regions()).get(village)!.name,
        postal: "11530",
        main: true,
      },
    });
  }
  for (const name of categoryNames)
    await db.category.upsert({
      where: { name },
      create: { name, id: slugify(name) },
      update: {},
    });
  for (const [i, m] of merchants.entries()) {
    const owner = await account("seller" + (i + 1), m.name);
    const id = slugify(m.name);
    await db.store.upsert({
      where: { id },
      create: {
        id,
        name: m.name,
        city: m.city,
        description: m.line,
        official: m.official,
        state: "ACTIVE",
        contact: owner.email,
        ownerId: owner.id,
      },
      update: {},
    });
  }
  for (const p of products) {
    const categoryId = slugify(
      categoryNames.find((_, i) => inCategory(p, i)) ?? categoryNames[0],
    );
    await db.product.upsert({
      where: { id: p.image },
      create: {
        id: p.image,
        name: p.name,
        storeId: slugify(p.store.name),
        categoryId,
        photo: p.photo,
        description: p.store.line + " · " + p.units + " bungkus per paket.",
        active: true,
        variants: {
          create: {
            id: p.image,
            name: p.units + " bungkus",
            price: p.price,
            stock: 99,
            wholesale: Math.floor(p.price * 0.95),
          },
        },
      },
      update: {},
    });
  }
  await db.voucher.upsert({
    where: { code: "HEMAT10" },
    create: {
      code: "HEMAT10",
      discount: 10,
      quota: 100,
      expiresAt: new Date(Date.now() + 90 * 86400000),
    },
    update: {},
  });
}
seed().finally(() => db.$disconnect());
