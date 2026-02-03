import { kv } from "@vercel/kv";
import { notFound } from "next/navigation";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params; // ✅ REQUIRED in Next.js 16

  const paste = await kv.hgetall<{
    content: string;
    expires_at: number | null;
    max_views: number | null;
    views: number;
  }>(`paste:${id}`);

  if (!paste) notFound();

  const now = Date.now();

  if (paste.expires_at && paste.expires_at <= now) {
    notFound();
  }

  if (paste.max_views !== null && paste.views >= paste.max_views) {
    notFound();
  }

  return (
    <main style={{ padding: 24 }}>
      <pre style={{ whiteSpace: "pre-wrap" }}>
        {paste.content}
      </pre>
    </main>
  );
}
