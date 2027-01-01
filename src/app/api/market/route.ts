import { auth } from "@/server/auth";
import { check, Problem, serial } from "@/server/db";
import { snapshot, mutate } from "@/server/market";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
async function handle(req: Request) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    const userId = session?.user.id;
    if (req.method === "GET")
      return Response.json(await snapshot(userId), {
        headers: { "Cache-Control": "private, no-store" },
      });
    check(
      req.headers.get("origin") ===
        new URL(process.env.BETTER_AUTH_URL!).origin,
    );
    check(userId, "Masuk dahulu", 401);
    const body = await req.json();
    const id = await serial((tx) => mutate(tx, userId, body));
    return Response.json({ id });
  } catch (e) {
    if (e instanceof Problem)
      return Response.json({ error: e.message }, { status: e.status });
    if (e instanceof ZodError || e instanceof SyntaxError)
      return Response.json(
        { error: "Periksa kembali isian formulir." },
        { status: 400 },
      );
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      const error =
        e.code === "P2002"
          ? "Data sudah ada"
          : e.code === "P2034"
            ? "Data berubah. Silakan coba lagi."
            : "Data tidak tersedia.";
      return Response.json({ error }, { status: 409 });
    }
    console.error("market error", e instanceof Error ? e.name : "unknown");
    return Response.json({ error: "Layanan tidak tersedia" }, { status: 500 });
  }
}
export { handle as GET, handle as POST };
