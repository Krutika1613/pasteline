// import { nanoid } from "nanoid";
// import { validatePasteInput } from "@/lib/validate";
// import { createPaste } from "@/lib/paste";

// export async function POST(req: Request) {
//   const body = await req.json();
//   const error = validatePasteInput(body);

//   if (error) {
//     return Response.json({ error }, { status: 400 });
//   }

//   const { content, ttl_seconds, max_views } = body;
//   const id = nanoid(8);
//   const now = Date.now();

//   const expires_at = ttl_seconds ? now + ttl_seconds * 1000 : null;

//   await createPaste(
//     id,
//     {
//       content,
//       created_at: now,
//       expires_at,
//       remaining_views: max_views ?? null,
//     },
//     ttl_seconds
//   );

//   const url = `${new URL(req.url).origin}/p/${id}`;

//   return Response.json({ id, url }, { status: 201 });
// }
