import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { object } from "@/server/media";
export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (
    !session ||
    req.headers.get("origin") !== new URL(process.env.BETTER_AUTH_URL!).origin
  )
    return new Response(null, { status: 403 });
  const ownerId = session.user.id;
  const user = await db.user.findUnique({ where: { id: ownerId } });
  if (!user || user.suspended) return new Response(null, { status: 403 });
  if (
    !req.headers.get("content-length") ||
    Number(req.headers.get("content-length")) > 4194304
  )
    return new Response(null, { status: 413 });
  if (
    (await db.photo.count({
      where: { ownerId, createdAt: { gte: new Date(Date.now() - 3600000) } },
    })) >= 50
  )
    return new Response(null, { status: 429 });
  const id = "upload-" + randomUUID();
  try {
    const input = sharp(Buffer.from(await req.arrayBuffer()), {
      limitInputPixels: 24000000,
    });
    if (!["jpeg", "png", "webp"].includes((await input.metadata()).format))
      return new Response(null, { status: 415 });
    const image = new Uint8Array(
      await input
        .rotate()
        .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
        .webp()
        .toBuffer(),
    );
    if (process.env.R2_BUCKET) await object(id, image);
    await db.photo.create({
      data: {
        id,
        ownerId,
        public: new URL(req.url).searchParams.get("public") === "1",
        image: process.env.R2_BUCKET ? null : image,
      },
    });
    return Response.json({ id });
  } catch {
    return new Response(null, { status: 400 });
  }
}
