import { nanoid } from "nanoid";
import { createPaste } from "@/lib/paste";

export async function POST(req: Request) {
  const body = await req.json();

  if (typeof body.content !== "string" || body.content.trim() === "") {
    return Response.json(
      { error: "content must be a non-empty string" },
      { status: 400 }
    );
  }

  if (
    body.ttl_seconds !== undefined &&
    (!Number.isInteger(body.ttl_seconds) || body.ttl_seconds < 1)
  ) {
    return Response.json(
      { error: "ttl_seconds must be >= 1" },
      { status: 400 }
    );
  }

  if (
    body.max_views !== undefined &&
    (!Number.isInteger(body.max_views) || body.max_views < 1)
  ) {
    return Response.json(
      { error: "max_views must be >= 1" },
      { status: 400 }
    );
  }

  const id = nanoid(8);

  const paste = {
    id,
    content: body.content,
    created_at: Date.now(),
    expires_at: body.ttl_seconds
      ? Date.now() + body.ttl_seconds * 1000
      : null,
    max_views: body.max_views ?? null,
    views: 0,
  };

  await createPaste(paste);

  return Response.json(
    {
      id,
      url: `${new URL(req.url).origin}/p/${id}`,
    },
    { status: 201 }
  );
}
