import { updateAddress } from "./addresses";
import { validatePhoto } from "./media";
import { sandbox } from "./providers";
import { z } from "zod";
import { check, db, local, Problem, type Tx } from "./db";
import {
  availableStore,
  canBuy,
  code,
  notify,
  payment,
  place,
  processOrder,
} from "./trade";
export async function snapshot(userId?: string, source: Tx = db) {
  const user = userId
    ? await source.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          image: true,
          admin: true,
          superAdmin: true,
          suspended: true,
          alerts: true,
          staff: {
            select: {
              store: { select: { id: true, name: true, state: true } },
            },
          },
          views: { orderBy: { last: "desc" }, take: 30 },
          store: {
            include: {
              staff: {
                select: {
                  user: { select: { id: true, name: true, email: true } },
                },
              },
            },
          },
          addresses: { orderBy: [{ main: "desc" }, { id: "asc" }] },
          carts: true,
          favorites: true,
          follows: true,
          notices: { orderBy: { createdAt: "desc" }, take: 60 },
        },
      })
    : null;
  check(!user?.suspended, "Akun dinonaktifkan");
  const admin = user?.admin;
  const mine = user?.store?.state === "ACTIVE" ? user.store.id : undefined;
  const team =
    mine ??
    (user?.staff?.store.state === "ACTIVE" ? user.staff.store.id : undefined);
  const tickets = user
    ? await source.ticket.findMany({
        where: admin ? {} : { userId: user.id },
        orderBy: { createdAt: "desc" },
      })
    : [];
  const payments = admin
    ? await source.payment.findMany({
        select: { id: true, checkoutId: true, status: true, amount: true },
        orderBy: { createdAt: "desc" },
      })
    : [];

  const [sold, stores, products, categories, vouchers, content, reviews] =
    await Promise.all([
      source.orderLine.groupBy({
        by: ["variantId"],
        where: { order: { status: "DONE" } },
        _sum: { qty: true },
      }),
      source.store.findMany({
        where: admin ? {} : availableStore,
        select: {
          id: true,
          name: true,
          city: true,
          hours: true,
          logo: true,
          banner: true,
          description: true,
          official: true,
          vacation: true,
          state: true,
          commission: !!admin,
          contact: !!admin,
          _count: { select: { followers: true } },
        },
        orderBy: { name: "asc" },
      }),
      source.product.findMany({
        where: admin
          ? {}
          : {
              OR: [
                { active: true, blocked: false, store: availableStore },
                ...(mine ? [{ storeId: mine }] : []),
              ],
            },
        include: { variants: { orderBy: { id: "asc" } } },
        orderBy: { createdAt: "asc" },
      }),
      source.category.findMany(),
      source.voucher.findMany({
        where: admin ? {} : { active: true, expiresAt: { gt: new Date() } },
      }),
      source.content.findMany({
        where: admin ? {} : { active: true },
        orderBy: { createdAt: "desc" },
      }),
      source.review.findMany({
        where: admin ? {} : { hidden: false },
        select: {
          id: true,
          text: true,
          rating: true,
          photo: true,
          reply: true,
          hidden: true,
          line: { select: { variant: { select: { productId: true } } } },
        },
      }),
    ]);
  const include = {
    lines: { include: { review: true } },
    events: { orderBy: { createdAt: "desc" as const } },
    issue: true,
  };
  const [purchases, orders, messages, withdrawals, ledger, users, audit] =
    await Promise.all([
      user
        ? source.checkout.findMany({
            where: { userId: user.id },
            include: { orders: { include } },
            orderBy: { createdAt: "desc" },
          })
        : [],
      admin || team
        ? source.storeOrder.findMany({
            where: {
              storeId: admin ? undefined : team,
              status: { not: "WAITING" },
              checkout: {
                status: { in: ["PAID", "PARTIAL", "REFUNDED"] },
                ...(!admin ? { userId: { not: user!.id } } : {}),
              },
              ...(!admin ? { store: availableStore } : {}),
            },
            include: {
              ...include,
              checkout: {
                select: { address: true, user: { select: { name: true } } },
              },
            },
            orderBy: { createdAt: "desc" },
          })
        : [],
      user
        ? source.message.findMany({
            where: {
              OR: [{ userId: user.id }, ...(mine ? [{ storeId: mine }] : [])],
            },
            include: {
              user: { select: { name: true } },
              store: { select: { name: true } },
            },
            orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          })
        : [],
      admin || mine
        ? source.withdrawal.findMany({
            where: admin ? {} : { storeId: mine },
            orderBy: { createdAt: "desc" },
          })
        : [],
      admin || mine
        ? source.ledger.findMany({
            where: admin ? {} : { storeId: mine },
            orderBy: { createdAt: "desc" },
          })
        : [],
      admin
        ? source.user.findMany({
            select: {
              id: true,
              email: true,
              name: true,
              suspended: true,
              admin: true,
              superAdmin: true,
            },
          })
        : [],
      admin
        ? source.audit.findMany({ orderBy: { createdAt: "desc" }, take: 150 })
        : [],
    ]);
  return {
    tickets,
    payments,
    sold,
    now: Date.now(),
    local,
    sandbox,
    realtime:
      process.env.PUSHER_KEY &&
      process.env.PUSHER_CLUSTER &&
      process.env.PUSHER_SECRET &&
      process.env.PUSHER_APP_ID
        ? { key: process.env.PUSHER_KEY, cluster: process.env.PUSHER_CLUSTER }
        : null,
    google: !!(
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ),
    user,
    stores,
    products,
    categories,
    vouchers,
    content,
    reviews,
    purchases,
    orders: orders.map((o) =>
      !admin && ["CANCELLED", "REFUNDED", "DONE"].includes(o.status)
        ? {
            ...o,
            notes: "",
            checkout: {
              address: "Alamat disembunyikan",
              user: { name: "Pembeli" },
            },
          }
        : o,
    ),
    messages,
    withdrawals,
    ledger,
    users,
    audit,
  };
}
const text = z.string().trim().min(1).max(100);
const long = text.max(1400);
const int = z.coerce.number().int().nonnegative().max(100000000);
const slug = text.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
export async function mutate(tx: Tx, userId: string, input: unknown) {
  const data = z.record(z.string(), z.unknown()).parse(input);
  const action = text.parse(data.action);
  const id = text.optional().parse(data.id);
  const user = await tx.user.findUnique({
    where: { id: userId },
    include: { store: true, staff: { include: { store: true } } },
  });
  check(user && !user.suspended);
  const { store, admin } = user;
  const mine = store?.state === "ACTIVE" ? store.id : undefined;
  if (!["cart", "message", "seen", "read", "view"].includes(action))
    await tx.audit.create({
      data: { actor: userId, action, target: id ?? "" },
    });
  switch (action) {
    case "merge": {
      const incoming = z.record(text, int.max(99)).parse(data.cart);
      check(Object.keys(incoming).length <= 100);
      for (const [variantId, n] of Object.entries(incoming)) {
        const v = await tx.variant.findFirst({
          where: {
            id: variantId,
            product: {
              active: true,
              blocked: false,
              store: canBuy(userId),
            },
          },
        });
        if (!v || !v.stock || !n) continue;
        const where = { userId_variantId: { userId, variantId } };
        const prev = await tx.cartItem.findUnique({ where });
        const qty = Math.min(v.stock, 99, (prev?.qty ?? 0) + n);
        await tx.cartItem.upsert({
          where,
          create: { userId, variantId, qty },
          update: { qty },
        });
      }
      break;
    }
    case "ticket":
      await tx.ticket.create({
        data: {
          userId,
          subject: text.parse(data.subject),
          message: long.parse(data.message),
        },
      });
      break;
    case "answer": {
      check(admin && id);
      const ticket = await tx.ticket.update({
        where: { id },
        data: { response: long.parse(data.response) },
      });
      await notify(tx, ticket.userId, "Tiket bantuan dijawab", "/help/tickets");
      break;
    }
    case "alerts":
      await tx.user.update({
        where: { id: userId },
        data: { alerts: z.boolean().parse(data.enabled) },
      });
      break;
    case "role": {
      check(user.superAdmin && id && id !== userId);
      if (data.admin === true)
        check(
          await tx.user.count({ where: { id, store: null, staff: null } }),
          "Gunakan akun tanpa peran toko untuk admin.",
          409,
        );
      await tx.user.update({
        where: { id, superAdmin: false, suspended: false },
        data: { admin: z.boolean().parse(data.admin) },
      });
      await tx.session.deleteMany({ where: { userId: id } });
      break;
    }
    case "bank":
      check(mine);
      await tx.store.update({
        where: { id: mine },
        data: { bank: text.parse(data.bank) },
      });
      break;
    case "view": {
      check(id);
      await tx.productView.upsert({
        where: { userId_productId: { userId, productId: id } },
        create: { userId, productId: id },
        update: { last: new Date() },
      });
      break;
    }
    case "staff": {
      check(mine);
      if (id) await tx.staff.delete({ where: { userId: id, storeId: mine } });
      else {
        const member = await tx.user.findFirstOrThrow({
          where: {
            email: text.parse(data.email).toLowerCase(),
            emailVerified: true,
            suspended: false,
            admin: false,
            store: null,
          },
        });
        check(
          !(await tx.storeOrder.count({
            where: {
              storeId: mine,
              checkout: { userId: member.id },
              status: { notIn: ["DONE", "CANCELLED", "REFUNDED"] },
            },
          })),
          "Calon staf masih memiliki pesanan aktif di toko ini",
          409,
        );
        await tx.staff.create({ data: { userId: member.id, storeId: mine } });
        await notify(
          tx,
          member.id,
          "Akses staf pesanan diberikan",
          "/seller/orders",
        );
      }
      break;
    }
    case "sale": {
      check(admin && id);
      const sale = int.max(90).parse(data.sale);
      const start = z.coerce.date().parse(data.start),
        end = z.coerce.date().parse(data.end);
      check(end > start, "Batas waktu tidak valid", 400);
      await tx.product.update({ where: { id }, data: { sale, start, end } });
      break;
    }
    case "checkout":
      return place(tx, user, data);
    case "payment":
      check(id && (local || (sandbox && data.result === "RETRY")));
      return payment(
        tx,
        id,
        userId,
        z.enum(["PAID", "FAILED", "RETRY"]).parse(data.result),
      );
    case "order":
      return processOrder(tx, user, store ?? user.staff?.store ?? null, data);
    case "requestSale":
      check(
        mine &&
          id &&
          (await tx.product.count({ where: { id, storeId: mine } })),
      );
      await tx.ticket.create({
        data: {
          userId,
          subject: "Flash Sale · " + id,
          message: long.parse(data.message),
        },
      });
      break;
    case "profile":
      await tx.user.update({
        where: { id: userId },
        data: {
          name: text.parse(data.name),
          phone: text.parse(data.phone),
          image: await validatePhoto(tx, userId, data.image, true),
        },
      });
      break;
    case "address":
    case "primaryAddress":
    case "removeAddress":
      return updateAddress(tx, userId, id, action, data);
    case "read":
      await tx.notice.updateMany({ where: { userId }, data: { read: true } });
      break;
    case "cart": {
      check(id);
      const qty = int.max(99).parse(data.qty);
      if (!qty) {
        await tx.cartItem.deleteMany({ where: { userId, variantId: id } });
        break;
      }
      const variant = await tx.variant.findFirst({
        where: {
          id,
          stock: { gte: qty },
          product: {
            active: true,
            blocked: false,
            store: canBuy(userId),
          },
        },
      });
      check(variant, "Stok tidak mencukupi atau toko libur", 409);
      await tx.cartItem.upsert({
        where: { userId_variantId: { userId, variantId: id } },
        create: { userId, variantId: id, qty },
        update: { qty },
      });
      break;
    }
    case "favorite":
      check(id);
      if (data.remove)
        await tx.favorite.deleteMany({ where: { userId, productId: id } });
      else await tx.favorite.create({ data: { userId, productId: id } });
      break;
    case "follow":
      check(id);
      if (data.remove)
        await tx.follow.deleteMany({ where: { userId, storeId: id } });
      else await tx.follow.create({ data: { userId, storeId: id } });
      break;
    case "store": {
      check(
        !user.staff && (!admin || store),
        "Gunakan akun non-admin untuk membuka toko",
        403,
      );
      const details = z
        .object({
          name: text,
          city: text,
          postal: z
            .string()
            .regex(/^\d{5}$/)
            .optional(),
          hours: text.default("08.00–17.00"),
          description: long,
          contact: text,
          vacation: z.boolean().default(false),
        })
        .parse(data);
      const branding = {
        logo: await validatePhoto(tx, userId, data.logo, true),
        banner: await validatePhoto(tx, userId, data.banner, true),
      };
      if (!store)
        await tx.store.create({
          data: {
            ...details,
            ...branding,
            id: slug.parse(data.slug),
            ownerId: userId,
          },
        });
      else {
        check(store.state !== "SUSPENDED");
        await tx.store.update({
          where: { id: store.id },
          data: {
            ...details,
            ...branding,
            ...(store.state === "REJECTED"
              ? { state: "PENDING", reason: "" }
              : {}),
          },
        });
      }
      break;
    }
    case "verify": {
      check(admin && id);
      const details = z
        .object({
          state: z.enum(["ACTIVE", "REJECTED", "SUSPENDED"]),
          commission: int.max(100),
          reason: z.string().max(300),
          official: z.boolean(),
        })
        .parse(data);
      if (details.state !== "ACTIVE")
        check(details.reason.trim(), "Isi alasan", 400);
      check(id !== store?.id && id !== user.staff?.storeId);
      if (details.state === "ACTIVE")
        check(
          await tx.store.count({ where: { id, owner: { suspended: false } } }),
          "Aktifkan akun pemilik terlebih dahulu",
          409,
        );
      const s = await tx.store.update({ where: { id }, data: details });
      await notify(
        tx,
        s.ownerId,
        "Toko " + s.name + " · " + s.state,
        "/seller/verification/status",
      );
      break;
    }
    case "product": {
      const product = z
        .object({
          name: text,
          description: long,
          photo: text.regex(
            /^(original|cokelat|pisang|promo|piknik|sarapan|bolu|upload-[a-f0-9-]+)$/,
          ),
          photos: z.array(text).max(5).default([]),
          categoryId: text,
          showcase: z.string().max(80).default(""),
          weight: int.min(1).max(50000),
          active: z.boolean(),
        })
        .parse(data);
      for (const photo of [product.photo, ...product.photos])
        if (photo.startsWith("upload-"))
          await validatePhoto(tx, userId, photo, true);
        else
          check(
            [
              "original",
              "cokelat",
              "pisang",
              "promo",
              "piknik",
              "sarapan",
              "bolu",
            ].includes(photo),
          );
      const variants = z
        .array(
          z.object({
            id: text.optional(),
            name: text,
            price: int.min(1),
            stock: int.max(100000),
            previous: int.optional(),
            wholesale: int.min(1).nullable(),
          }),
        )
        .min(1)
        .max(20)
        .parse(data.variants);
      const storeId = admin ? text.parse(data.storeId) : mine;
      check(storeId);
      const productId = id ?? code("p").toLowerCase();
      if (id)
        await tx.product.update({ where: { id, storeId }, data: product });
      else
        await tx.product.create({
          data: { ...product, id: productId, storeId },
        });
      for (const v of variants) {
        check(
          !v.wholesale || v.wholesale <= v.price,
          "Harga grosir melebihi harga normal",
          400,
        );
        const { id: variantId, previous: before, ...values } = v;
        if (variantId) {
          const previous = await tx.variant.findFirstOrThrow({
            where: { id: variantId, productId },
          });
          check(
            before === previous.stock,
            "Stok berubah. Buka ulang editor.",
            409,
          );
          await tx.variant.update({
            where: { id: variantId },
            data: {
              ...values,
              movements: {
                create: {
                  delta: v.stock - previous.stock,
                  reason: "Edit produk",
                },
              },
            },
          });
        } else
          await tx.variant.create({
            data: {
              ...values,
              productId,
              movements: { create: { delta: v.stock, reason: "Stok awal" } },
            },
          });
      }
      return productId;
    }
    case "stock": {
      check(id && (admin || mine));
      const v = await tx.variant.findFirstOrThrow({
        where: { id, product: { storeId: admin ? undefined : mine } },
      });
      const stock = int.max(100000).parse(data.stock);
      check(v.stock === data.previous, "Stok berubah. Muat ulang halaman", 409);
      await tx.variant.update({
        where: { id },
        data: {
          stock,
          movements: {
            create: { delta: stock - v.stock, reason: "Penyesuaian" },
          },
        },
      });
      break;
    }
    case "archive":
      check(id && (admin || mine));
      await tx.product.update({
        where: { id, storeId: admin ? undefined : mine },
        data: { active: false },
      });
      break;
    case "moderate":
      check(admin && id);
      await tx.product.update({
        where: { id },
        data: { blocked: z.boolean().parse(data.blocked) },
      });
      break;
    case "category":
      check(admin);
      await tx.category.create({
        data: { id: slug.parse(data.slug), name: text.parse(data.name) },
      });
      break;
    case "voucher": {
      check(admin || mine);
      const v = z
        .object({
          code: text.max(32).toUpperCase(),
          discount: int.min(1).max(100),
          quota: int.min(1),
          minimum: int,
          expiresAt: z.coerce.date().min(new Date()),
        })
        .parse(data);
      await tx.voucher.create({ data: { ...v, storeId: admin ? null : mine } });
      break;
    }
    case "disableVoucher":
      check(id && (admin || mine));
      await tx.voucher.update({
        where: { code: id, storeId: admin ? undefined : mine },
        data: { active: false },
      });
      break;
    case "seen": {
      check(id);
      const ids = z.array(text).min(1).max(100).parse(data.ids);
      if (data.seller) check(mine);
      await tx.message.updateMany({
        where: {
          id: { in: ids },
          read: false,
          ...(data.seller
            ? { userId: id, storeId: mine, fromStore: false }
            : { userId, storeId: id, fromStore: true }),
        },
        data: { read: true },
      });
      break;
    }
    case "message": {
      const storeId = text.parse(data.storeId),
        fromStore = !!data.recipient;
      const to = await tx.store.findFirstOrThrow({
        where: { id: storeId, ...availableStore },
      });
      if (fromStore) check(mine === storeId);
      else check(storeId !== store?.id && storeId !== user.staff?.storeId);
      const buyer = fromStore ? text.parse(data.recipient) : userId;
      if (fromStore)
        check(await tx.message.count({ where: { storeId, userId: buyer } }));
      const thread = { userId: buyer, storeId };
      const replyToId = text.nullish().parse(data.replyToId) ?? null;
      const productId = text.nullish().parse(data.productId) ?? null;
      const orderId = text.nullish().parse(data.orderId) ?? null;
      const body = z
        .string()
        .trim()
        .max(1400)
        .parse(data.body ?? "");
      const photo =
        (await validatePhoto(tx, userId, data.photo, false)) ?? null;
      check(body || photo, "Tulis pesan atau pilih gambar.", 400);
      check(!(productId && orderId));
      if (replyToId)
        check(
          await tx.message.findFirst({ where: { ...thread, id: replyToId } }),
        );
      if (productId)
        check(
          await tx.product.findFirst({
            where: { storeId, id: productId, active: true, blocked: false },
          }),
        );
      if (orderId)
        check(
          await tx.storeOrder.findFirst({
            where: { storeId, id: orderId, checkout: { userId: buyer } },
          }),
        );
      const record = {
        ...thread,
        body,
        photo,
        fromStore,
        replyToId,
        productId,
        orderId,
      };
      const key = z.string().uuid().optional().parse(data.requestKey);
      const messageId = key ? "msg-" + key : undefined;
      if (messageId) {
        const prior = await tx.message.findUnique({ where: { id: messageId } });
        if (prior) {
          check(
            await tx.message.findFirst({ where: { id: messageId, ...record } }),
            "Pesan berbeda. Coba lagi.",
            409,
          );
          return messageId;
        }
      }
      const sent = await tx.message.create({
        data: { id: messageId, ...record },
      });
      await notify(
        tx,
        fromStore ? buyer : to.ownerId,
        "Pesan baru · " + (fromStore ? to.name : user.name),
        fromStore
          ? "/chat?store=" + encodeURIComponent(storeId)
          : "/seller/chat?buyer=" + encodeURIComponent(buyer),
      );
      return sent.id;
    }
    case "replyReview":
      check(id && mine);
      await tx.review.update({
        where: { id, line: { order: { storeId: mine } } },
        data: { reply: long.parse(data.reply) },
      });
      break;
    case "hideReview":
      check(id && admin);
      await tx.review.update({
        where: { id },
        data: { hidden: z.boolean().parse(data.hidden) },
      });
      break;
    case "withdraw": {
      check(mine);
      const amount = int.min(10000).parse(data.amount);
      const bank = text.parse(data.bank);
      const requestKey = z.string().uuid().parse(data.requestKey);
      const prior = await tx.withdrawal.findUnique({
        where: { storeId_requestKey: { storeId: mine, requestKey } },
      });
      if (prior) {
        check(
          prior.bank === bank && prior.amount === amount,
          "Permintaan penarikan berbeda",
          409,
        );
        return prior.id;
      }
      const balance = await tx.ledger.aggregate({
        where: { storeId: mine },
        _sum: { amount: true },
      });
      check((balance._sum.amount ?? 0) >= amount, "Saldo tidak cukup", 409);
      const w = await tx.withdrawal.create({
        data: { storeId: mine, bank, amount, requestKey },
      });
      await tx.ledger.create({
        data: { storeId: mine, amount: -amount, reference: "withdraw:" + w.id },
      });
      return w.id;
    }
    case "settle": {
      check(admin && id);
      const status = z.enum(["PAID", "REJECTED"]).parse(data.status);
      const pending = await tx.withdrawal.findUniqueOrThrow({
        where: { id, status: "PENDING" },
        include: {
          store: { include: { owner: { select: { suspended: true } } } },
        },
      });
      check(
        pending.store.ownerId !== userId &&
          pending.storeId !== user.staff?.storeId,
      );
      if (status === "PAID")
        check(
          pending.store.state === "ACTIVE" && !pending.store.owner.suspended,
          "Pencairan ditahan karena toko tidak aktif",
          409,
        );
      const w = await tx.withdrawal.update({
        where: { id, status: "PENDING" },
        data: { status, proof: text.parse(data.proof) },
      });
      if (status === "REJECTED")
        await tx.ledger.create({
          data: {
            storeId: w.storeId,
            amount: w.amount,
            reference: "restore:" + id,
          },
        });
      break;
    }
    case "suspend":
      check(admin && id && id !== userId);
      await tx.user.update({
        where: { id, admin: false },
        data: { suspended: z.boolean().parse(data.suspended) },
      });
      await tx.session.deleteMany({ where: { userId: id } });
      break;
    case "publish":
      check(admin);
      await tx.content.create({
        data: {
          kind: z.enum(["banner", "faq"]).parse(data.kind),
          title: text.parse(data.title),
          body: long.parse(data.body),
        },
      });
      break;
    case "unpublish":
      check(admin && id);
      await tx.content.update({ where: { id }, data: { active: false } });
      break;
    default:
      throw new Problem("Aksi tidak dikenal");
  }
}
