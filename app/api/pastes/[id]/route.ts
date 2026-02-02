import { NextRequest, NextResponse } from "next/server";
import { getPaste, incrementViews } from "@/lib/paste";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const paste = await getPaste(id);
  if (!paste) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const now = Date.now();

  if (paste.expires_at && now >= paste.expires_at) {
    return NextResponse.json({ error: "Expired" }, { status: 404 });
  }

  if (paste.max_views !== null && paste.views >= paste.max_views) {
    return NextResponse.json({ error: "View limit exceeded" }, { status: 404 });
  }

  await incrementViews(id);

  const remaining_views =
    paste.max_views === null
      ? null
      : Math.max(paste.max_views - paste.views - 1, 0);

  return NextResponse.json({
    content: paste.content,
    remaining_views,
    expires_at: paste.expires_at
      ? new Date(paste.expires_at).toISOString()
      : null,
  });
}
