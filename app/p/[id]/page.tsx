import { notFound } from "next/navigation";

async function fetchPaste(id: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/pastes/${id}`, {
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json();
}

export default async function PastePage({ params }: { params: { id: string } }) {
  const data = await fetchPaste(params.id);
  if (!data) notFound();

  return (
    <main style={{ padding: 24 }}>
      <pre>{data.content}</pre>
    </main>
  );
}
