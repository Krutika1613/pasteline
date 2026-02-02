import { kv } from "@vercel/kv";

/** Redis key helper */
export function pasteKey(id: string) {
  return `paste:${id}`;
}

/** Paste shape used in the app */
export type Paste = {
  id: string;
  content: string;
  created_at: number;      // epoch ms
  expires_at: number | null;
  max_views: number | null;
  views: number;
};

/** Save a paste to Redis */
export async function savePaste(id: string, paste: Paste) {
  await kv.hset(pasteKey(id), {
    id: paste.id,
    content: paste.content,
    created_at: paste.created_at,
    expires_at: paste.expires_at,
    max_views: paste.max_views,
    views: paste.views,
  });
}

/** Fetch a paste from Redis */
export async function getPaste(id: string): Promise<Paste | null> {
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

/** Increment view count atomically */
export async function incrementViews(id: string) {
  await kv.hincrby(pasteKey(id), "views", 1);
}

/** Delete paste */
export async function deletePaste(id: string) {
  await kv.del(pasteKey(id));
}

export async function createPaste(paste: Paste) {
  await savePaste(paste.id, paste);
}
