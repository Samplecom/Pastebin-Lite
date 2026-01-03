import { redis } from "@/lib/redis";
import { notFound, redirect } from "next/navigation";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PastePage(props: PageProps) {
  const { id } = await props.params;   // ✅ unwrap the Promise safely

  const data = await redis.hgetall<Record<string, any>>(`paste:${id}`);

  if (!data || !data.content) return notFound();

  const views = Number(data.views ?? 0);
  const max = Number(data.max_views ?? 0);

  
  await redis.hincrby(`paste:${id}`, "views", 1);

  // delete when max reached
  if (max && views + 1 >= max) {
    await redis.del(`paste:${id}`);
  }

  const ttl = await redis.ttl(`paste:${id}`);

  async function deletePaste() {
    "use server";
    await redis.del(`paste:${id}`);
    redirect("/");
  }

  return (
    <div style={{ padding: 30 }}>
      <h2>Info</h2>

      <pre>{String(data.content)}</pre>

      <p>
        Views: {views + 1}
        {max ? ` / ${max}` : ""}
      </p>

      <p>Expires in: {ttl} seconds</p>

      <form action={deletePaste}>
        <button
          style={{
            marginTop: 10,
            background: "red",
            color: "white",
            padding: "8px 14px",
            borderRadius: 6
          }}
        >
          Delete Info
        </button>
      </form>
    </div>
  );
}
