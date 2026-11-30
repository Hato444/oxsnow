"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import AdminHire from "@/components/hire/AdminHire";
import AdminFilms from "@/components/AdminFilms";
import AdminCommercial from "@/components/AdminCommercial";
import AdminPushToggle from "@/components/admin/AdminPushToggle";

function timeLabel(ts) {
  try {
    return new Date(Number(ts)).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function money(minor, currency = "LSL") {
  return `${currency === "LSL" ? "M " : ""}${(Number(minor || 0) / 100).toFixed(2)}`;
}

const STATUS_STYLES = {
  paid: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  pending: "border-ember/40 bg-ember/5 text-silver-2",
  awaiting_authorisation: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  awaiting_confirmation: "border-ember/50 bg-ember/10 text-ember",
  reported: "border-ember/50 bg-ember/10 text-ember",
  failed: "border-red-500/40 bg-red-500/10 text-red-300",
  cancelled: "border-red-500/40 bg-red-500/10 text-red-300",
  expired: "border-white/15 bg-white/[0.03] text-ash",
};

const inputClass =
  "mt-2 h-11 w-full rounded-lg border border-white/15 bg-ink px-4 text-sm text-silver outline-none transition-colors placeholder:text-ash focus:border-ember";

function Stat({ label, value, fire = false }) {
  return (
    <div className="bg-ink-2 px-6 py-7 text-center">
      <p className={`text-3xl font-black tracking-tight ${fire ? "text-fire" : "text-metal"}`}>
        {value}
      </p>
      <p className="mt-2 text-[0.6rem] uppercase tracking-[0.28em] text-ash">{label}</p>
    </div>
  );
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("overview");
  const [busyOrder, setBusyOrder] = useState("");
  const [orderMessage, setOrderMessage] = useState("");
  const [toast, setToast] = useState(null);
  const prevVerifyRef = useRef(null);

  const check = useCallback(async () => {
    try {
      const r = await fetch("/api/community?device=admin-check");
      const d = await r.json();
      setAuthed(Boolean(d.founder));
      if (d.founder) {
        const res = await fetch("/api/admin");
        const overview = await res.json();
        if (overview.ok) setData(overview);
      }
    } catch {
      setAuthed(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(check, 0);
    return () => clearTimeout(t);
  }, [check]);

  async function login(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const d = await r.json().catch(() => ({ ok: false }));
      if (!r.ok || !d.ok) throw new Error(d.error || "Sign-in failed");
      setAuthed(true);
      setPassword("");
      const res = await fetch("/api/admin");
      const overview = await res.json();
      if (overview.ok) setData(overview);
    } catch (err) {
      setError(err.message || "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthed(false);
    setData(null);
  }

  const refresh = useCallback(async () => {
    const res = await fetch("/api/admin", { cache: "no-store" });
    const overview = await res.json();
    if (overview.ok) setData(overview);
  }, []);

  useEffect(() => {
    if (!authed) return undefined;
    const id = setInterval(() => {
      refresh();
    }, 20000);
    return () => clearInterval(id);
  }, [authed, refresh]);

  useEffect(() => {
    if (!data) return;
    const count = (data.orders || []).filter((o) => o.status === "awaiting_confirmation").length;
    if (prevVerifyRef.current !== null && count > prevVerifyRef.current) {
      setToast({ id: Date.now(), text: "New EcoCash payment waiting — open Payments to Verify." });
    }
    prevVerifyRef.current = count;
  }, [data]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 9000);
    return () => clearTimeout(t);
  }, [toast]);

  async function orderAction(action, orderId) {
    if (busyOrder) return;
    setBusyOrder(orderId);
    setOrderMessage("");
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, orderId }),
      });
      const result = await res.json().catch(() => ({ ok: false }));
      if (!res.ok || !result.ok) throw new Error(result.error || "Could not update order.");
      setOrderMessage(
        action === "verify-order"
          ? "Payment verified — access granted."
          : "Payment rejected."
      );
      await refresh();
    } catch (err) {
      setOrderMessage(err.message || "Could not update order.");
    } finally {
      setBusyOrder("");
    }
  }

  if (authed === null) {
    return (
      <section className="mx-auto grid w-full max-w-5xl place-items-center px-5 pb-24 pt-40 sm:px-8">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-white/15 border-t-ember" />
      </section>
    );
  }

  if (authed === false) {
    return (
      <section className="mx-auto w-full max-w-md px-5 pb-24 pt-40 sm:px-8">
        <p className="eyebrow flex items-center gap-3">
          <span className="rule-fire" />
          Studio Admin
        </p>
        <h1 className="mt-5 text-3xl font-black tracking-tight text-metal">
          Founder access only.
        </h1>
        <form onSubmit={login} className="card mt-8 space-y-5 p-7">
          <label className="block">
            <span className="eyebrow">Founder password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              className={inputClass}
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="btn btn-primary w-full disabled:opacity-60"
          >
            {busy ? "Checking…" : "Enter Dashboard"}
          </button>
        </form>
      </section>
    );
  }

  const rev = data?.revenue || {};
  const orders = data?.orders || [];
  const verifyOrders = orders.filter((o) => o.status === "awaiting_confirmation");
  const verifyCount = verifyOrders.length;
  const TABS = [
    { id: "overview", label: "Overview" },
    { id: "verify", label: `Payments to Verify (${verifyCount})` },
    { id: "orders", label: `Orders (${orders.length})` },
    { id: "academy", label: `Academy (${data?.academy?.length || 0})` },
    { id: "services", label: `Project briefs (${data?.serviceEnquiries?.length || 0})` },
    { id: "hire", label: "Equipment Hire" },
    { id: "films", label: "Film Drafts" },
    { id: "commercial", label: "Commercial" },
    { id: "newsletter", label: `Newsletter (${data?.newsletter?.length || 0})` },
    { id: "audit", label: "Audit" },
  ];

  return (
    <section className="mx-auto w-full max-w-7xl px-5 pb-24 pt-36 sm:px-8">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-0 z-[140] px-3 pt-[max(0.5rem,env(safe-area-inset-top))]"
          >
            <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 rounded-xl border border-ember/50 bg-[#1b0d07] px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
              <p role="status" className="text-sm font-semibold text-silver-2">
                {toast.text}
              </p>
              <button
                type="button"
                onClick={() => {
                  setToast(null);
                  setTab("verify");
                }}
                className="shrink-0 rounded-full border border-ember/50 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-ember"
              >
                View
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow flex items-center gap-3">
            <span className="rule-fire" />
            Studio Admin · Founder
          </p>
          <h1 className="mt-5 text-3xl font-black tracking-tight text-metal sm:text-4xl">
            Operations Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <AdminPushToggle />
          <button
            type="button"
            onClick={refresh}
            className="rounded-full border border-white/12 px-5 py-2.5 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-steel transition-colors hover:border-ember hover:text-ember"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={logout}
            className="rounded-full border border-white/12 px-5 py-2.5 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-steel transition-colors hover:border-red-500/50 hover:text-red-300"
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="no-scrollbar mt-10 flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`shrink-0 cursor-pointer rounded-full border px-5 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] transition-colors ${
              tab === t.id
                ? "border-ember bg-ember/10 text-white"
                : "border-white/12 text-steel hover:border-white/25"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8"
        >
          {tab === "services" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-metal">Project briefs</h2>
              {(data?.serviceEnquiries || []).map((enquiry) => (
                <article key={enquiry.id} className="card p-6">
                  <div className="flex flex-wrap justify-between gap-3"><h3 className="font-bold text-white">{enquiry.name} · {enquiry.service}</h3><span className="text-xs text-steel">{timeLabel(enquiry.created_at)}</span></div>
                  <p className="mt-2 break-all text-sm text-silver-2">{enquiry.email}{enquiry.phone ? ` · ${enquiry.phone}` : ""}</p>
                  <p className="mt-2 text-sm text-steel">Estimated budget: {enquiry.budget ? `M ${enquiry.budget}` : "Not provided"} · Timeline: {enquiry.timeline || "Not provided"}</p>
                  <dl className="mt-4 grid gap-3 sm:grid-cols-2">{Object.entries(enquiry.details || {}).map(([key, value]) => <div key={key}><dt className="text-xs font-semibold uppercase tracking-wider text-ash">{key.replace(/([A-Z])/g, " $1")}</dt><dd className="mt-1 whitespace-pre-wrap break-words text-sm text-silver-2">{String(value)}</dd></div>)}</dl>
                  <p className="mt-4 text-xs text-ash">Reference: {enquiry.id}</p>
                </article>
              ))}
              {!data?.serviceEnquiries?.length && <p className="text-sm text-steel">No project briefs yet.</p>}
            </div>
          )}
          {tab === "overview" && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 md:grid-cols-5">
                <Stat label="Revenue (paid)" value={money(rev.revenue_minor)} fire />
                <Stat label="Paid Orders" value={rev.paid_count || "0"} />
                <Stat label="Pending" value={rev.pending_count || "0"} />
                <Stat label="Failed / Cancelled" value={rev.failed_count || "0"} />
                <Stat label="Accounts" value={data?.customers?.total || "0"} />
              </div>

              {verifyCount > 0 && (
                <button
                  type="button"
                  onClick={() => setTab("verify")}
                  className="flex w-full items-center justify-between gap-4 rounded-xl border border-ember/50 bg-ember/10 px-5 py-4 text-left transition-colors hover:border-ember"
                >
                  <span>
                    <span className="block text-sm font-bold text-ember">
                      {verifyCount} EcoCash payment{verifyCount === 1 ? "" : "s"} waiting for verification
                    </span>
                    <span className="mt-0.5 block text-xs text-silver-2">
                      Verify each reference against your merchant SMS or statement.
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full bg-ember px-4 py-2 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-black">
                    Review
                  </span>
                </button>
              )}

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="card p-6">
                  <h2 className="text-lg font-bold text-metal">Entitlements by title</h2>
                  <p className="mt-1 text-[0.7rem] text-ash">
                    Who owns what — rentals plus active Cultural Passes.
                  </p>
                  <ul className="mt-5 space-y-3">
                    {(data?.entitlements || []).map((e) => (
                      <li
                        key={e.movie_id}
                        className="flex items-center justify-between border-b border-white/8 pb-3 text-sm last:border-0"
                      >
                        <span className={e.movie_id === "__cultural_pass__" ? "text-fire font-semibold" : "text-silver-2"}>
                          {e.movie_id === "__cultural_pass__" ? "Cultural Pass (active)" : e.movie_id}
                        </span>
                        <span className="font-bold text-metal">{e.holders}</span>
                      </li>
                    ))}
                    {(data?.entitlements || []).length === 0 && (
                      <li className="text-sm text-ash">No entitlements yet.</li>
                    )}
                  </ul>
                </div>

                <div className="card p-6">
                  <h2 className="text-lg font-bold text-metal">Latest payment events</h2>
                  <p className="mt-1 text-[0.7rem] text-ash">
                    Raw audit trail — newest first.
                  </p>
                  <ul className="mt-5 space-y-3">
                    {(data?.audit || []).slice(0, 10).map((a, i) => (
                      <li key={i} className="border-b border-white/8 pb-3 text-sm last:border-0">
                        <div className="flex items-center justify-between gap-3">
                          <span className="truncate font-semibold text-silver-2">
                            {a.event}
                          </span>
                          <span className="shrink-0 text-[0.65rem] text-ash">
                            {timeLabel(a.created_at)}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-[0.7rem] text-ash">
                          {a.order_id}
                          {a.detail ? ` · ${a.detail}` : ""}
                        </p>
                      </li>
                    ))}
                    {(data?.audit || []).length === 0 && (
                      <li className="text-sm text-ash">No events yet.</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {tab === "orders" && (
            <div className="space-y-4">
              {orderMessage && (
                <p role="status" className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-silver-2">
                  {orderMessage}
                </p>
              )}
              <div className="card overflow-x-auto p-0">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-[0.6rem] uppercase tracking-[0.2em] text-ash">
                      <th className="px-5 py-4">Order</th>
                      <th className="px-5 py-4">Title</th>
                      <th className="px-5 py-4">Amount</th>
                      <th className="px-5 py-4">Provider / Ref</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Phone</th>
                      <th className="px-5 py-4">Created</th>
                      <th className="px-5 py-4">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => {
                      const title =
                        o.movie_id === "__cultural_pass__"
                          ? "Cultural Pass"
                          : o.movie_id === "__donation__"
                            ? "Donation"
                            : o.movie_id;
                      const canVerify = !["paid", "failed", "cancelled", "expired"].includes(o.status);
                      return (
                        <tr key={o.id} className="border-b border-white/6 last:border-0 hover:bg-white/[0.02]">
                          <td className="max-w-[170px] truncate px-5 py-3.5 font-mono text-[0.7rem] text-ash">
                            {o.id}
                          </td>
                          <td className="px-5 py-3.5 font-semibold text-silver-2">{title}</td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-metal">
                            {money(o.amount_minor, o.currency)}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="block text-[0.7rem] uppercase tracking-wider text-steel">
                              {o.provider || "—"}
                            </span>
                            <span className="block max-w-[180px] truncate font-mono text-[0.68rem] text-ash">
                              {o.provider_ref || "—"}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-block rounded-full border px-3 py-1 text-[0.6rem] font-bold uppercase tracking-[0.14em] ${
                                STATUS_STYLES[o.status] || "border-white/15 text-steel"
                              }`}
                            >
                              {o.status.replace(/_/g, " ")}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-steel">
                            {o.phone ? `+266 ${o.phone}` : "—"}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-ash">
                            {timeLabel(o.created_at)}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5">
                            {canVerify ? (
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  disabled={busyOrder === o.id}
                                  onClick={() => orderAction("verify-order", o.id)}
                                  className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-emerald-300 transition-colors hover:border-emerald-400 disabled:opacity-50"
                                >
                                  {busyOrder === o.id ? "Working…" : "Verify & Mark Paid"}
                                </button>
                                <button
                                  type="button"
                                  disabled={busyOrder === o.id}
                                  onClick={() => orderAction("reject-order", o.id)}
                                  className="rounded-full border border-white/12 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-steel transition-colors hover:border-red-500/50 hover:text-red-300 disabled:opacity-50"
                                >
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <span className="text-[0.65rem] text-ash">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {orders.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-5 py-10 text-center text-ash">
                          No orders yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "verify" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-metal">Payments to Verify</h2>
                  <p className="mt-1 text-sm leading-relaxed text-steel">
                    EcoCash reports waiting. Match the reference, amount and time against your merchant
                    records before approving. Verified payments unlock the film or pass automatically.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={refresh}
                  className="rounded-full border border-white/12 px-5 py-2.5 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-steel transition-colors hover:border-ember hover:text-ember"
                >
                  Refresh
                </button>
              </div>

              {orderMessage && (
                <p role="status" className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-silver-2">
                  {orderMessage}
                </p>
              )}

              {verifyOrders.length === 0 ? (
                <div className="card p-10 text-center">
                  <p className="text-sm text-steel">Nothing waiting. Every EcoCash payment is verified.</p>
                </div>
              ) : (
                <div className="grid gap-4 lg:grid-cols-2">
                  {verifyOrders.map((o) => {
                    const title =
                      o.movie_id === "__cultural_pass__"
                        ? "Cultural Pass"
                        : o.movie_id === "__donation__"
                          ? "Donation"
                          : o.movie_id;
                    return (
                      <article key={o.id} className="card p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-ember">
                              Awaiting verification
                            </p>
                            <h3 className="mt-1 text-lg font-bold text-metal">{title}</h3>
                          </div>
                          <span className="text-lg font-black text-fire">
                            {money(o.amount_minor, o.currency)}
                          </span>
                        </div>
                        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <dt className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-ash">Reference</dt>
                            <dd className="mt-0.5 break-all font-mono text-[0.75rem] text-silver-2">
                              {o.provider_ref || "—"}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-ash">Phone</dt>
                            <dd className="mt-0.5 text-[0.75rem] text-silver-2">
                              {o.phone ? `+266 ${o.phone}` : "—"}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-ash">Reported</dt>
                            <dd className="mt-0.5 text-[0.75rem] text-silver-2">{timeLabel(o.created_at)}</dd>
                          </div>
                          <div>
                            <dt className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-ash">Order</dt>
                            <dd className="mt-0.5 truncate font-mono text-[0.65rem] text-ash">{o.id}</dd>
                          </div>
                        </dl>
                        <div className="mt-5 flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={busyOrder === o.id}
                            onClick={() => orderAction("verify-order", o.id)}
                            className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-emerald-300 transition-colors hover:border-emerald-400 disabled:opacity-50"
                          >
                            {busyOrder === o.id ? "Working…" : "Verify & Mark Paid"}
                          </button>
                          <button
                            type="button"
                            disabled={busyOrder === o.id}
                            onClick={() => orderAction("reject-order", o.id)}
                            className="rounded-full border border-white/12 px-4 py-2 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-steel transition-colors hover:border-red-500/50 hover:text-red-300 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === "academy" && (
            <div className="card overflow-x-auto p-0">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-[0.6rem] uppercase tracking-[0.2em] text-ash">
                    <th className="px-5 py-4">Name</th>
                    <th className="px-5 py-4">Contact</th>
                    <th className="px-5 py-4">District</th>
                    <th className="px-5 py-4">Track</th>
                    <th className="px-5 py-4">Applied</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.academy || []).map((a) => (
                    <tr key={a.id} className="border-b border-white/6 last:border-0 hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5 font-semibold text-silver-2">{a.name}</td>
                      <td className="px-5 py-3.5">
                        <a href={`mailto:${a.email}`} className="block text-steel hover:text-ember">
                          {a.email}
                        </a>
                        <span className="text-[0.7rem] text-ash">{a.phone}</span>
                      </td>
                      <td className="px-5 py-3.5 text-steel">{a.district || "—"}</td>
                      <td className="px-5 py-3.5 text-steel">{a.track || "—"}</td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-ash">
                        {timeLabel(a.created_at)}
                      </td>
                    </tr>
                  ))}
                  {(!data?.academy || data.academy.length === 0) && (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-ash">
                        No applications yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === "hire" && <AdminHire />}
          {tab === "films" && <AdminFilms />}
          {tab === "commercial" && <AdminCommercial />}

          {tab === "newsletter" && (
            <div className="card p-6">
              <h2 className="text-lg font-bold text-metal">Newsletter subscribers</h2>
              <p className="mt-1 text-[0.7rem] text-ash">
                {data?.newsletter?.length || 0} emails — newest first.
              </p>
              <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {(data?.newsletter || []).map((n) => (
                  <li
                    key={n.email}
                    className="flex items-center justify-between gap-3 rounded-lg border border-white/8 bg-white/[0.02] px-4 py-3 text-sm"
                  >
                    <span className="truncate text-silver-2">{n.email}</span>
                    <span className="shrink-0 text-[0.65rem] text-ash">
                      {timeLabel(n.created_at)}
                    </span>
                  </li>
                ))}
                {(!data?.newsletter || data.newsletter.length === 0) && (
                  <li className="text-sm text-ash">No subscribers yet.</li>
                )}
              </ul>
            </div>
          )}

          {tab === "audit" && (
            <div className="card p-6">
              <h2 className="text-lg font-bold text-metal">Payment audit trail</h2>
              <p className="mt-1 text-[0.7rem] text-ash">
                Last 50 events across all orders — newest first.
              </p>
              <ul className="mt-5 space-y-2.5">
                {(data?.audit || []).map((a, i) => (
                  <li
                    key={i}
                    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-white/8 pb-2.5 text-sm last:border-0"
                  >
                    <span className="font-mono text-[0.72rem] text-ash">{a.order_id}</span>
                    <span className="font-semibold text-silver-2">{a.event}</span>
                    <span className="text-[0.72rem] text-steel">{a.detail}</span>
                    <span className="ml-auto text-[0.65rem] text-ash">
                      {timeLabel(a.created_at)}
                    </span>
                  </li>
                ))}
                {(!data?.audit || data.audit.length === 0) && (
                  <li className="text-sm text-ash">No events yet.</li>
                )}
              </ul>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
