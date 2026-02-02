"use client";

import { useState } from "react";

export default function Home() {
  const [content, setContent] = useState("");
  const [ttl, setTtl] = useState("");
  const [views, setViews] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setUrl("");

    try {
     const res = await fetch("/api/pastes", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    content,
    ttl_seconds: ttl ? Number(ttl) : undefined,
    max_views: views ? Number(views) : undefined,
  }),
});

const text = await res.text();
const data = text ? JSON.parse(text) : null;

if (!res.ok) {
  setError(data?.error || "Something went wrong");
  return;
}

setUrl(data.url);

    } catch (err) {
      console.error(err);
      setError("Failed to connect to server");
    }
  }

  return (
    <main style={{ padding: 24, maxWidth: 600 }}>
      <h2>Pastebin Lite</h2>

      <form onSubmit={handleSubmit}>
        <textarea
          placeholder="Enter your paste"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={8}
          style={{ width: "100%" }}
        />

        <br /><br />

        <input
          placeholder="TTL seconds (optional)"
          value={ttl}
          onChange={(e) => setTtl(e.target.value)}
        />

        <br /><br />

        <input
          placeholder="Max views (optional)"
          value={views}
          onChange={(e) => setViews(e.target.value)}
        />

        <br /><br />

        <button type="submit">Create Paste</button>
      </form>

      {url && (
        <p>
          ✅ Share link: <a href={url}>{url}</a>
        </p>
      )}

      {error && <p style={{ color: "red" }}>{error}</p>}
    </main>
  );
}
