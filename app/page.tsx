"use client";

import { useState } from "react";
import { QRCodeCanvas } from "qrcode.react";

export default function Home() {
  const [content, setContent] = useState("");
  const [ttl, setTtl] = useState(600);
  const [maxViews, setMaxViews] = useState(5);
  const [password, setPassword] = useState("");
  const [link, setLink] = useState("");

  async function createPaste() {
    const res = await fetch("/api/pastes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content,
        ttl_seconds: ttl,
        max_views: maxViews,
        password,
      }),
    });

    const data = await res.json();
    setLink(data.url);
  }

  return (
    <main className="min-h-screen p-10 bg-gray-900 text-white">
      <h1 className="text-3xl font-bold mb-6">Pastebin Lite+</h1>

      <textarea
        className="w-full h-40 text-white p-3 rounded"
        placeholder="Type your text here…"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />

      <div className="mt-4 flex gap-3 items-center">
        <label>TTL (seconds)</label>
        <input
          className="text-blue p-2"
          type="number"
          value={ttl}
          onChange={(e) => setTtl(Number(e.target.value))}
        />

        <label>Max Views</label>
        <input
          className="text-white p-2"
          type="number"
          value={maxViews}
          onChange={(e) => setMaxViews(Number(e.target.value))}
        />
      </div>

      <div className="mt-4">
        <label>Password (optional)</label>
        <input
          className="text-black p-2 ml-2"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <button
        onClick={createPaste}
        className="mt-5 bg-blue-500 px-4 py-2 rounded"
      >
        Create Paste
      </button>

      {link && (
        <div className="mt-6">
          <p>Your paste link:</p>

          <a href={link} className="text-blue-400 underline">
            {link}
          </a>

          <button
            className="ml-3 bg-green-600 px-3 py-1 rounded"
            onClick={() => navigator.clipboard.writeText(link)}
          >
            Copy Link
          </button>

          <div className="mt-5">
            <QRCodeCanvas value={link} />
          </div>
        </div>
      )}
    </main>
  );
}
