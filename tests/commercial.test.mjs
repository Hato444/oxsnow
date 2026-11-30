import test from "node:test";
import assert from "node:assert/strict";
import { newDb } from "pg-mem";

process.env.NODE_ENV = "test";
const commercial = await import("../src/lib/commercial/data.js");

const memory = newDb();
memory.public.none(`
  CREATE TABLE commercial_items (
    id text primary key, title text not null, client text default '', category text default '',
    description text default '', year integer default 0, runtime text default '',
    poster_url text default '', video_url text default '', published boolean default false,
    featured boolean default false, sort_order integer default 0,
    created_at bigint, updated_at bigint
  );
`);
const { Pool } = memory.adapters.createPg();
const pool = new Pool();
commercial.useTestDatabase(pool);

const valid = {
  title: "Maseru Launch Coverage",
  client: "Client Brand",
  category: "Event",
  description: "A short film covering the launch.",
  year: 2026,
  runtime: "4 min",
  posterUrl: "https://example.com/poster.jpg",
  videoUrl: "https://example.com/coverage.mp4",
};

test("commercial validation requires a title, category and safe media URLs", () => {
  assert.deepEqual(commercial.validateCommercial(commercial.normalizeCommercial(valid)), []);
  assert.match(commercial.validateCommercial(commercial.normalizeCommercial({ ...valid, title: "" }))[0], /title/i);
  assert.match(commercial.validateCommercial(commercial.normalizeCommercial({ ...valid, category: "Unknown" }))[0], /category/i);
  assert.match(commercial.validateCommercial(commercial.normalizeCommercial({ ...valid, videoUrl: "" }))[0], /video URL/i);
  assert.match(commercial.validateCommercial(commercial.normalizeCommercial({ ...valid, videoUrl: "javascript:alert(1)" }))[0], /https/i);
  assert.deepEqual(commercial.CATEGORIES, ["Coverage", "Demonstration", "Session", "Event"]);
});

test("saved items stay private until published and editing preserves publication", async () => {
  const saved = await commercial.saveItem(valid);
  assert.equal(saved.published, false);
  assert.equal((await commercial.listPublished()).length, 0);

  await commercial.setPublished(saved.id, true);
  const publicItems = await commercial.listPublished();
  assert.equal(publicItems.length, 1);
  assert.equal(publicItems[0].title, valid.title);
  assert.equal(publicItems[0].posterUrl, valid.posterUrl);

  await commercial.saveItem({ ...valid, id: saved.id, title: "Edited Coverage" });
  const afterEdit = await commercial.listPublished();
  assert.equal(afterEdit.length, 1);
  assert.equal(afterEdit[0].title, "Edited Coverage");
});

test("featured items lead the public list and items can be reordered and removed", async () => {
  const second = await commercial.saveItem({ ...valid, title: "Studio Demo", category: "Demonstration" });
  await commercial.setPublished(second.id, true);
  await commercial.saveItem({ ...valid, id: second.id, title: "Studio Demo", category: "Demonstration", featured: true });

  const [first, ...rest] = await commercial.listPublished();
  assert.equal(first.title, "Studio Demo");
  assert.equal(first.featured, true);
  assert.equal(rest.length, 1);

  await commercial.reorderItems([second.id, rest[0].id]);
  assert.equal((await commercial.listAll()).find((item) => item.id === second.id).sortOrder, 0);

  await commercial.deleteItem(second.id);
  assert.equal((await commercial.listPublished()).length, 1);
});
