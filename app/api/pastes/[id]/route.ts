import { redis } from "@/lib/redis";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const { password } = await req.json();
  const data = await redis.hgetall<Record<string, any>>(`paste:${params.id}`);

  if (!data || !data.content) {
    return Response.json({ error: "Not found" });
  }

  if (data.password && data.password !== password) {
    return Response.json({ error: "Password required or incorrect" });
  }

  const views = Number(data.views ?? 0);
  const max = Number(data.max_views ?? 0);

  await redis.hincrby(`paste:${params.id}`, "views", 1);

  if (max && views + 1 >= max) {
    await redis.del(`paste:${params.id}`);
  }

  const ttl = await redis.ttl(`paste:${params.id}`);

  return Response.json({
    content: data.content,
    views: views + 1,
    max_views: max,
    ttl,
  });
}
