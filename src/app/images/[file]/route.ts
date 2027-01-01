import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { object } from "@/server/media";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const missing = () => new Response(null, { status: 404 });
  if (!/^upload-[a-f0-9-]{36}\.webp$/.test(file)) return missing();
  const id = file.slice(0, -5);
  const p = await db.photo.findUnique({ where: { id } });
  if (!p) return missing();
  if (!p.public) {
    const s = await auth.api.getSession({ headers: req.headers });
    if (!s) return missing();
    const user = await db.user.findUnique({ where: { id: s.user.id } });
    if (!user || user.suspended) return missing();
    if (user.id !== p.ownerId) {
      const message = await db.message.findFirst({
        where: {
          photo: id,
          OR: [{ userId: user.id }, { store: { ownerId: user.id } }],
        },
      });
      const issue = await db.issue.findFirst({
        where: {
          photo: id,
          ...(user.admin ? {} : { order: { store: { ownerId: user.id } } }),
        },
      });
      if (!message && !issue) return missing();
    }
  }
  return new Response(
    p.image ? new Uint8Array(p.image) : (await object(id)).body,
    {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": p.public ? "public,max-age=86400" : "private,no-store",
      },
    },
  );
}
