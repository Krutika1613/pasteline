import { kv } from "@vercel/kv";
import { NextRequest } from "next/server";
import { getNow } from "@/lib/time";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params; // ✅ REQUIRED in Next.js 16
  const now = getNow(req);

  const key = `paste:${id}`;
  const paste = await kv.hgetall<{
    content: string;
    expires_at: number | null;
    max_views: number | null;
    views: number;
  }>(key);

  if (!paste) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  // TTL check
  if (paste.expires_at && paste.expires_at <= now) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  // View limit check
  if (paste.max_views !== null && paste.views >= paste.max_views) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  // ✅ Consume ONE view (API fetch counts as view)
  await kv.hincrby(key, "views", 1);

  return Response.json({
    content: paste.content,
    remaining_views:
      paste.max_views === null
        ? null
        : Math.max(0, paste.max_views - (paste.views + 1)),
    expires_at: paste.expires_at
      ? new Date(paste.expires_at).toISOString()
      : null,
  });
}
