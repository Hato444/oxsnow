import { randomUUID } from "crypto";
import { ensureSchema as productionSchema, query as productionQuery } from "../db.js";
import { CATEGORIES } from "./categories.js";

let ensureSchema = productionSchema;
let query = productionQuery;

export function useTestDatabase(pool) {
  if (process.env.NODE_ENV !== "test") throw new Error("Test database injection is disabled.");
  ensureSchema = async () => {};
  query = (sql, params) => pool.query(sql, params);
}

export { CATEGORIES };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class CommercialError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function trimmed(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

function safeUrl(value) {
  const url = String(value ?? "").trim();
  if (!url) return true;
  if (/^\/[A-Za-z0-9._~%/-]*$/.test(url)) return true;
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

export function normalizeCommercial(input = {}) {
  const year = Number(input.year);
  const sortOrder = Number(input.sortOrder);
  return {
    title: trimmed(input.title, 120),
    client: trimmed(input.client, 120),
    category: trimmed(input.category, 40),
    description: trimmed(input.description, 2000),
    year: Number.isInteger(year) ? year : 0,
    runtime: trimmed(input.runtime, 40),
    posterUrl: trimmed(input.posterUrl, 500),
    videoUrl: trimmed(input.videoUrl, 500),
    featured: input.featured === true,
    published: input.published === true,
    sortOrder: Number.isInteger(sortOrder) ? sortOrder : 0,
  };
}

export function validateCommercial(item) {
  const errors = [];
  if (!item.title) errors.push("A title is required.");
  if (!CATEGORIES.includes(item.category)) errors.push("Choose a valid category.");
  if (!item.videoUrl) errors.push("A video URL is required.");
  else if (!safeUrl(item.videoUrl)) errors.push("The video URL must be an https link.");
  if (!safeUrl(item.posterUrl)) errors.push("The poster URL must be an https link or a local path.");
  if (item.year !== 0 && (item.year < 2000 || item.year > 2100)) errors.push("Year must be between 2000 and 2100.");
  return errors;
}

function mapRow(row) {
  return {
    id: row.id,
    title: row.title,
    client: row.client,
    category: row.category,
    description: row.description,
    year: Number(row.year) || 0,
    runtime: row.runtime,
    posterUrl: row.poster_url,
    videoUrl: row.video_url,
    published: Boolean(row.published),
    featured: Boolean(row.featured),
    sortOrder: Number(row.sort_order) || 0,
    createdAt: Number(row.created_at) || 0,
    updatedAt: Number(row.updated_at) || 0,
  };
}

export async function listPublished() {
  await ensureSchema();
  const { rows } = await query(
    "SELECT * FROM commercial_items WHERE published = true ORDER BY featured DESC, sort_order ASC, created_at DESC"
  );
  return rows.map(mapRow);
}

export async function listAll() {
  await ensureSchema();
  const { rows } = await query(
    "SELECT * FROM commercial_items ORDER BY featured DESC, sort_order ASC, created_at DESC"
  );
  return rows.map(mapRow);
}

export async function saveItem(payload = {}) {
  const item = normalizeCommercial(payload);
  const errors = validateCommercial(item);
  if (errors.length) throw new CommercialError(errors[0]);
  if (payload.id && !UUID.test(payload.id)) throw new CommercialError("Invalid item.");

  const id = payload.id || randomUUID();
  const now = Date.now();
  await ensureSchema();
  await query(
    `INSERT INTO commercial_items
       (id, title, client, category, description, year, runtime, poster_url, video_url,
        published, featured, sort_order, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$13)
     ON CONFLICT (id) DO UPDATE SET
       title = EXCLUDED.title, client = EXCLUDED.client, category = EXCLUDED.category,
       description = EXCLUDED.description, year = EXCLUDED.year, runtime = EXCLUDED.runtime,
       poster_url = EXCLUDED.poster_url, video_url = EXCLUDED.video_url,
       featured = EXCLUDED.featured, sort_order = EXCLUDED.sort_order, updated_at = EXCLUDED.updated_at`,
    [
      id, item.title, item.client, item.category, item.description, item.year,
      item.runtime, item.posterUrl, item.videoUrl, false, item.featured,
      item.sortOrder, now,
    ]
  );
  return { ...item, id, published: false, createdAt: now, updatedAt: now };
}

export async function setPublished(id, published) {
  if (!UUID.test(id)) throw new CommercialError("Invalid item.");
  await ensureSchema();
  const result = await query(
    "UPDATE commercial_items SET published = $1, updated_at = $2 WHERE id = $3",
    [published === true, Date.now(), id]
  );
  if (!result.rowCount) throw new CommercialError("Item not found.", 404);
}

export async function deleteItem(id) {
  if (!UUID.test(id)) throw new CommercialError("Invalid item.");
  await ensureSchema();
  await query("DELETE FROM commercial_items WHERE id = $1", [id]);
}

export async function reorderItems(ids) {
  if (!Array.isArray(ids) || ids.length > 200 || ids.some((id) => !UUID.test(id))) {
    throw new CommercialError("Invalid order.");
  }
  await ensureSchema();
  for (let index = 0; index < ids.length; index += 1) {
    await query("UPDATE commercial_items SET sort_order = $1 WHERE id = $2", [index, ids[index]]);
  }
}
