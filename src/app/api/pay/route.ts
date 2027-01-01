import { auth } from "@/server/auth";
import { snap } from "@/server/providers";
import { db } from "@/server/db";
export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (
    !session ||
    req.headers.get("origin") !==
      new URL(process.env.BETTER_AUTH_URL!).origin ||
    !(await db.user.findFirst({
      where: { id: session.user.id, suspended: false },
    }))
  )
    return Response.json({ error: "Masuk dahulu" }, { status: 403 });
  try {
    return Response.json({
      url: await snap(String((await req.json()).id), session.user.id),
    });
  } catch {
    return Response.json(
      { error: "Sesi pembayaran tidak tersedia" },
      { status: 409 },
    );
  }
}
