import { searchRegions } from "@/server/regions";
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 3 || q.length > 80) return Response.json([]);
  return Response.json(await searchRegions(q), {
    headers: { "Cache-Control": "public, max-age=86400" },
  });
}
