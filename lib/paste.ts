import { kv } from "@vercel/kv";

/** Redis key helper */
export function pasteKey(id: string) {
  return `paste:${id}`;
}

export type Paste = {
  id: string;
  content: string;
  created_at: number;
  expires_at: number | null;
  max_views: number | null;
  views: number;
};

/** Create & save paste */
export async function createPaste(paste: Paste) {
  await kv.hset(pasteKey(paste.id), {
    id: paste.id,
    content: paste.content,
    created_at: paste.created_at,
    expires_at: paste.expires_at,
    max_views: paste.max_views,
    views: paste.views,
  });
}

/** Get paste WITHOUT consuming a view */
export async function getPasteRaw(id: string): Promise<Paste | null> {
  const data = await kv.hgetall<Record<string, string>>(pasteKey(id));
  if (!data || !data.id) return null;

  return {
    id: data.id,
    content: data.content,
    created_at: Number(data.created_at),
    expires_at: data.expires_at ? Number(data.expires_at) : null,
    max_views: data.max_views ? Number(data.max_views) : null,
    views: Number(data.views),
  };
}

/** Get paste AND consume a view (API logic) */
export async function getPasteAndConsumeView(
  id: string,
  now: number
): Promise<{
  content: string;
  remaining_views: number | null;
  expires_at: string | null;
} | null> {
  const paste = await getPasteRaw(id);
  if (!paste) return null;

  if (paste.expires_at && paste.expires_at <= now) {
    await kv.del(pasteKey(id));
    return null;
  }

  if (paste.max_views !== null && paste.views >= paste.max_views) {
    await kv.del(pasteKey(id));
    return null;
  }

  await kv.hincrby(pasteKey(id), "views", 1);

  const remaining =
    paste.max_views === null
      ? null
      : Math.max(paste.max_views - (paste.views + 1), 0);

  return {
    content: paste.content,
    remaining_views: remaining,
    expires_at: paste.expires_at
      ? new Date(paste.expires_at).toISOString()
      : null,
  };
}
