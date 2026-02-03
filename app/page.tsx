"use client";
import { useState } from "react";

export default function Home() {
  const [content, setContent] = useState("");
  const [ttl, setTtl] = useState("");
  const [views, setViews] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult("");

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

      const data = await res.json();

      if (!res.ok) setError(data.error || "Something went wrong");
      else setResult(data.url);
    } catch {
      setError("Failed to connect to server");
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg, #667eea, #764ba2)",
        color: "white",
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          width: 400,
          background: "rgba(0,0,0,0.3)",
          padding: 24,
          borderRadius: 12,
          textAlign: "center",
        }}
      >
        <h1 style={{ fontWeight: "bold", fontStyle: "italic", fontSize: 24 }}>
          Pastebin Lite
        </h1>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Paste content..."
          style={{ width: "100%", height: 120, marginTop: 12 }}
        />

        <input
          placeholder="TTL (seconds)"
          value={ttl}
          onChange={(e) => setTtl(e.target.value)}
          style={{ width: "100%", marginTop: 8 }}
        />

        <input
          placeholder="Max views"
          value={views}
          onChange={(e) => setViews(e.target.value)}
          style={{ width: "100%", marginTop: 8 }}
        />

        <button style={{ marginTop: 12, width: "100%" }}>Create Paste</button>

        {result && (
          <p style={{ marginTop: 12 }}>
            Share: <a href={result}>{result}</a>
          </p>
        )}

        {error && <p style={{ color: "red", marginTop: 12 }}>{error}</p>}
      </form>
    </main>
  );
}
