import { selection } from "@/server/trade";
import { z } from "zod";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { rates, sandbox } from "@/server/providers";
export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (
    !sandbox ||
    !session ||
    req.headers.get("origin") !== new URL(process.env.BETTER_AUTH_URL!).origin
  )
    return new Response(null, { status: 403 });
  const userId = session.user.id;
  try {
    const { address, items, directQty } = z
      .object({
        address: z.string(),
        items: z.array(z.string()).min(1).max(100),
        directQty: z.number().int().positive().max(99).optional(),
      })
      .parse(await req.json());
    const dest = await db.address.findFirstOrThrow({
      where: { userId, id: String(address) },
    });
    const cart = await selection(db, userId, items, directQty);
    const groups = new Map<string, { postal: string; weight: number }>();
    for (const row of cart) {
      const p = row.variant.product;
      groups.set(p.storeId, {
        postal: p.store.postal ?? "",
        weight: (groups.get(p.storeId)?.weight ?? 0) + row.qty * p.weight,
      });
    }
    return Response.json(
      Object.fromEntries(
        await Promise.all(
          [...groups].map(async ([id, g]) => [
            id,
            await rates(g.postal, dest.postal ?? "", g.weight),
          ]),
        ),
      ),
    );
  } catch {
    return Response.json(
      { error: "Periksa kode pos dan ketersediaan layanan kurir." },
      { status: 400 },
    );
  }
}
