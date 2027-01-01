import { auth } from "@/server/auth";
import { events } from "@/server/events";
export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (
    !events ||
    !session ||
    req.headers.get("origin") !== new URL(process.env.BETTER_AUTH_URL!).origin
  )
    return new Response(null, { status: 403 });
  const data = await req.formData();
  const name = "private-" + session.user.id;
  if (data.get("channel_name") !== name)
    return new Response(null, { status: 403 });
  return Response.json(
    events.authorizeChannel(String(data.get("socket_id")), name),
  );
}
