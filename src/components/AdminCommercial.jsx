"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CATEGORIES } from "@/lib/commercial/categories";

const input =
  "mt-2 w-full rounded-lg border border-white/15 bg-ink px-4 py-3 text-sm text-silver outline-none focus:border-ember";

function emptyForm(index = 0) {
  return { category: "Coverage", year: "", sortOrder: index };
}

export default function AdminCommercial() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm());
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const response = await fetch("/api/admin/commercial", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setItems(data.items);
    } catch (error) {
      setMessage(error.message || "Could not load commercial items.");
    }
  }

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, []);

  async function send(body) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/commercial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      await load();
      return data;
    } catch (error) {
      setMessage(error.message || "Could not complete that action.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function save(event) {
    event.preventDefault();
    const data = await send({ action: "save", item: form });
    if (!data) return;
    setForm((previous) => ({ ...previous, id: data.item.id }));
    setMessage(
      data.item.published
        ? "Published item updated."
        : "Saved as a private draft. Use Publish when it is ready for the public reel."
    );
  }

  async function move(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const ordered = [...items];
    const [moved] = ordered.splice(index, 1);
    ordered.splice(target, 0, moved);
    setItems(ordered);
    await send({ action: "reorder", ids: ordered.map((item) => item.id) });
  }

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-metal">Commercial & coverage</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-steel">
              Post brand films, demonstrations, sessions and events. Drafts stay private until you
              publish them; published items appear free to watch on the public commercial reel.
            </p>
          </div>
          <Link href="/commercial" target="_blank" className="btn btn-ghost">
            View public reel ↗
          </Link>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" className="btn btn-ghost" onClick={() => { setForm(emptyForm(items.length)); setMessage(""); }}>
            New item
          </button>
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => { setForm({ ...item }); setMessage(""); }}
              className={`rounded-full border px-4 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.14em] transition-colors ${
                form.id === item.id
                  ? "border-ember bg-ember/10 text-white"
                  : "border-white/12 text-steel hover:border-white/25"
              }`}
            >
              {item.title}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {items.length === 0 && (
          <div className="card p-6 text-sm text-steel">
            No commercial items yet. Add the first one below.
          </div>
        )}
        {items.map((item, index) => (
          <article key={item.id} className="card flex flex-wrap items-center gap-4 p-5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold text-white">{item.title}</h3>
                <span
                  className={`rounded-full border px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.14em] ${
                    item.published
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                      : "border-white/15 text-ash"
                  }`}
                >
                  {item.published ? "Published" : "Draft"}
                </span>
                {item.featured && (
                  <span className="rounded-full border border-ember/40 bg-ember/10 px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-ember">
                    Featured
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-ash">
                {[item.client, item.category, item.year || null].filter(Boolean).join(" · ")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" disabled={busy} onClick={() => move(index, -1)} className="btn btn-ghost disabled:opacity-40" aria-label={`Move ${item.title} up`}>↑</button>
              <button type="button" disabled={busy} onClick={() => move(index, 1)} className="btn btn-ghost disabled:opacity-40" aria-label={`Move ${item.title} down`}>↓</button>
              <button type="button" disabled={busy} onClick={() => send({ action: "publish", id: item.id, published: !item.published })} className="btn btn-ghost disabled:opacity-40">
                {item.published ? "Unpublish" : "Publish"}
              </button>
              <button type="button" disabled={busy} onClick={() => { if (window.confirm(`Delete "${item.title}"?`)) send({ action: "delete", id: item.id }); }} className="btn btn-ghost disabled:opacity-40">
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>

      <form onSubmit={save} className="card space-y-5 p-6">
        <h3 className="text-lg font-bold text-metal">{form.id ? "Edit item" : "New commercial item"}</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-semibold text-silver-2">
            Title *
            <input className={input} required value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </label>
          <label className="block text-xs font-semibold text-silver-2">
            Client / brand
            <input className={input} value={form.client || ""} onChange={(e) => setForm({ ...form, client: e.target.value })} />
          </label>
          <label className="block text-xs font-semibold text-silver-2">
            Category
            <select className={input} value={form.category || "Coverage"} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label className="block text-xs font-semibold text-silver-2">
            Year
            <input className={input} inputMode="numeric" value={form.year || ""} onChange={(e) => setForm({ ...form, year: e.target.value })} />
          </label>
          <label className="block text-xs font-semibold text-silver-2">
            Runtime
            <input className={input} placeholder="e.g. 4 min" value={form.runtime || ""} onChange={(e) => setForm({ ...form, runtime: e.target.value })} />
          </label>
          <label className="block text-xs font-semibold text-silver-2">
            Poster image URL
            <input className={input} placeholder="https://… or /posters/image.jpg" value={form.posterUrl || ""} onChange={(e) => setForm({ ...form, posterUrl: e.target.value })} />
          </label>
          <label className="block text-xs font-semibold text-silver-2 sm:col-span-2">
            Video URL *
            <input className={input} required placeholder="https://…/coverage.mp4" value={form.videoUrl || ""} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} />
          </label>
          <label className="block text-xs font-semibold text-silver-2 sm:col-span-2">
            Description
            <textarea className={input} rows={3} value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm text-steel">
          <input type="checkbox" checked={Boolean(form.featured)} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
          Feature this item at the top of the reel
        </label>
        {message && <p role="status" className="text-sm text-silver-2">{message}</p>}
        <button type="submit" disabled={busy} className="btn btn-primary disabled:opacity-50">
          {busy ? "Saving…" : form.id ? "Save changes" : "Save draft"}
        </button>
      </form>
    </div>
  );
}
