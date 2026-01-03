import { redis } from "@/lib/redis";
import { randomUUID } from "crypto";

export async function POST(req: Request) {
  const body = await req.json();
  const id = randomUUID();

  await redis.hmset(`paste:${id}`, {
    content: body.content,
    views: 0,
    max_views: body.max_views || 0,
    password: body.password || "",
  });

  if (body.ttl_seconds) {
    await redis.expire(`paste:${id}`, body.ttl_seconds);
  }

  return Response.json({
    id,
    url: `${process.env.NEXT_PUBLIC_BASE_URL}/p/${id}`,
  });
}

export async function DELETE(req: Request) {
  const { id } = await req.json();
  await redis.del(`paste:${id}`);
  return Response.json({ ok: true });
}
