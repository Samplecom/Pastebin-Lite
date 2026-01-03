import { NextRequest } from "next/server";
import { redis } from "@/lib/redis";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;             // ← await the params (required now)

  const { password } = await request.json();

  const data = await redis.hgetall<Record<string, any>>(
    `paste:${id}`
  );

  if (!data || !data.content) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  // password check
  if (data.password && data.password !== password) {
    return Response.json(
      { error: "Password required or incorrect" },
      { status: 401 }
    );
  }

  // views logic
  const views = Number(data.views ?? 0);
  const max = Number(data.max_views ?? 0);

  await redis.hincrby(`paste:${id}`, "views", 1);

  if (max && views + 1 >= max) {
    await redis.del(`paste:${id}`);
  }

  const ttl = await redis.ttl(`paste:${id}`);

  return Response.json({
    content: data.content,
    views: views + 1,
    max_views: max,
    ttl,
  });
}
