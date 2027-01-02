import { z } from "zod";
import { check, type Tx } from "./db";
import { regions } from "./regions";

const fields = z.object({
  label: z.string().trim().min(1).max(32),
  recipient: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .max(24)
    .transform((v) => v.replace(/[ ()-]/g, "").replace(/^\+?62/, "0"))
    .pipe(z.string().regex(/^08\d{8,11}$/)),
  village: z.string().regex(/^\d{2}\.\d{2}\.\d{2}\.\d{4}$/),
  postal: z
    .string()
    .trim()
    .regex(/^[1-9]\d{4}$/),
  detail: z.string().trim().min(8).max(500),
  notes: z.string().trim().max(180).default(""),
  main: z.boolean().default(false),
});

export async function updateAddress(
  tx: Tx,
  userId: string,
  id: string | undefined,
  action: string,
  data: Record<string, unknown>,
) {
  const old = id ? await tx.address.findFirst({ where: { id, userId } }) : null;
  check(id ? old : action === "address", "Alamat tidak ditemukan", 404);
  if (old)
    check(
      old.version === data.version,
      "Alamat sudah berubah. Buka ulang untuk melihat versi terbaru.",
      409,
    );
  if (action === "removeAddress" && old) {
    await tx.address.delete({ where: { id: old.id, userId } });
    if (old.main) {
      const next = await tx.address.findFirst({
        where: { userId },
        orderBy: { id: "asc" },
      });
      if (next)
        await tx.address.update({
          where: { id: next.id },
          data: { main: true, version: { increment: 1 } },
        });
    }
    return;
  }
  const setPrimary = async () =>
    tx.address.updateMany({
      where: { userId, main: true, ...(id ? { id: { not: id } } : {}) },
      data: { main: false, version: { increment: 1 } },
    });
  if (action === "primaryAddress" && old) {
    if (!old.main) {
      await setPrimary();
      await tx.address.update({
        where: { id: old.id, userId },
        data: { main: true, version: { increment: 1 } },
      });
    }
    return old.id;
  }
  const values = fields.parse(data);
  const region = (await regions()).get(values.village)?.name;
  check(region, "Pilih kelurahan dari daftar wilayah.", 400);
  const count = await tx.address.count({ where: { userId } });
  check(old || count < 30, "Maksimal 30 alamat tersimpan.", 400);
  const main = values.main || !!old?.main || count === 0;
  if (main && !old?.main) await setPrimary();
  const record = { ...values, region, main };
  const result = old
    ? await tx.address.update({
        where: { id: old.id, userId },
        data: { ...record, version: { increment: 1 } },
      })
    : await tx.address.create({ data: { ...record, userId } });
  return result.id;
}
