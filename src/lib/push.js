import { sendNotification, setVapidDetails } from "web-push";
import { ensureSchema, query } from "./db";

const publicKey = (process.env.VAPID_PUBLIC_KEY || "").trim();
const privateKey = (process.env.VAPID_PRIVATE_KEY || "").trim();
const subject = (process.env.VAPID_SUBJECT || "mailto:oxsnowstudio@gmail.com").trim();

let configured = false;

export function pushConfigured() {
  return Boolean(publicKey && privateKey);
}

export function getVapidPublicKey() {
  return publicKey;
}

function ensureVapid() {
  if (configured || !pushConfigured()) return;
  setVapidDetails(subject, publicKey, privateKey);
  configured = true;
}

// Notify every admin device that opted in. Returns how many were sent.
export async function sendAdminPush({ title, body, orderId = "", url = "/admin" }) {
  if (!pushConfigured()) return { sent: 0, skipped: "not_configured" };
  ensureVapid();
  await ensureSchema();
  const { rows } = await query(
    "SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE enabled = TRUE"
  );
  const payload = JSON.stringify({ title, body, orderId, url });
  const stale = [];
  let sent = 0;

  await Promise.all(
    rows.map(async (row) => {
      try {
        await sendNotification(
          { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } },
          payload,
          { TTL: 300 }
        );
        sent += 1;
      } catch (err) {
        if (err?.statusCode === 404 || err?.statusCode === 410) stale.push(row.endpoint);
      }
    })
  );

  if (stale.length > 0) {
    await query("DELETE FROM push_subscriptions WHERE endpoint = ANY($1)", [stale]).catch(() => {});
  }
  return { sent, stale: stale.length };
}
