import { createHash, timingSafeEqual } from "node:crypto";
import { reconcileSandbox, sandbox } from "@/server/providers";
export async function POST(req: Request) {
  if (!sandbox) return new Response(null, { status: 404 });
  try {
    const { order_id, status_code, gross_amount, signature_key } =
      await req.json();
    const signature = createHash("sha512")
      .update(
        String(order_id) +
          status_code +
          gross_amount +
          process.env.MIDTRANS_SERVER_KEY,
      )
      .digest();
    if (
      !/^[a-f0-9]{128}$/i.test(signature_key) ||
      !timingSafeEqual(signature, Buffer.from(signature_key, "hex"))
    )
      return new Response(null, { status: 403 });
    await reconcileSandbox(order_id);
    return Response.json({ ok: true });
  } catch {
    return new Response(null, { status: 503 });
  }
}
