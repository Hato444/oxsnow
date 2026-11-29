"use client";

import { useCallback, useEffect, useState } from "react";
import { Bell, BellOff } from "lucide-react";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) output[i] = raw.charCodeAt(i);
  return output;
}

export default function AdminPushToggle() {
  const [state, setState] = useState("checking");
  const [message, setMessage] = useState("");
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(true);
  const [busy, setBusy] = useState(false);

  const registerWorker = useCallback(async () => {
    const registration = await navigator.serviceWorker.register("/sw.js");
    await navigator.serviceWorker.ready;
    return registration;
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      const ua = navigator.userAgent || "";
      const ios = /iphone|ipad|ipod/i.test(ua);
      const standalone =
        window.matchMedia?.("(display-mode: standalone)")?.matches ||
        window.navigator.standalone === true;
      setIsIos(ios);
      setIsStandalone(standalone);

      const supported =
        typeof window !== "undefined" &&
        "serviceWorker" in navigator &&
        "PushManager" in window &&
        "Notification" in window;
      if (!supported) {
        setState("unsupported");
        return;
      }
      if (ios && !standalone) {
        setState("ios-install");
        return;
      }
      try {
        const res = await fetch("/api/admin/push", { cache: "no-store" });
        const data = await res.json();
        if (cancelled) return;
        if (!data.ok || !data.configured) {
          setState("unconfigured");
          return;
        }
        const registration = await registerWorker();
        const existing = await registration.pushManager.getSubscription();
        if (cancelled) return;
        setState(existing ? "on" : "off");
      } catch {
        if (!cancelled) setState("off");
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [registerWorker]);

  async function enable() {
    setBusy(true);
    setMessage("");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setMessage("Notifications were blocked. Allow them in your browser settings.");
        setState("off");
        return;
      }
      const keyRes = await fetch("/api/admin/push", { cache: "no-store" });
      const keyData = await keyRes.json();
      if (!keyData.ok || !keyData.publicKey) throw new Error("Notifications are not configured yet.");
      const registration = await registerWorker();
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(keyData.publicKey),
      });
      const res = await fetch("/api/admin/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: subscription.toJSON() }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not enable notifications.");
      setState("on");
    } catch (err) {
      setMessage(err.message || "Could not enable notifications.");
    } finally {
      setBusy(false);
    }
  }

  async function disable() {
    setBusy(true);
    setMessage("");
    try {
      const registration = await registerWorker();
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await fetch("/api/admin/push", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint, enabled: false }),
        }).catch(() => {});
        await subscription.unsubscribe();
      }
      setState("off");
    } catch (err) {
      setMessage(err.message || "Could not turn notifications off.");
    } finally {
      setBusy(false);
    }
  }

  if (state === "checking") {
    return <span className="text-[0.6rem] uppercase tracking-[0.16em] text-ash">Checking notifications…</span>;
  }

  if (state === "unsupported") {
    return <span className="text-[0.6rem] uppercase tracking-[0.16em] text-ash">Notifications unsupported here</span>;
  }

  if (state === "unconfigured") {
    return <span className="text-[0.6rem] uppercase tracking-[0.16em] text-ash">Notifications not configured</span>;
  }

  if (state === "ios-install" || (isIos && !isStandalone)) {
    return (
      <span className="max-w-[240px] text-[0.6rem] leading-relaxed text-amber-300">
        On iPhone: tap Share, then Add to Home Screen. Open Oxsnow from the home screen to turn on
        notifications.
      </span>
    );
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={state === "on" ? disable : enable}
        disabled={busy}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[0.6rem] font-bold uppercase tracking-[0.16em] transition-colors disabled:opacity-50 ${
          state === "on"
            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:border-emerald-400"
            : "border-white/12 text-steel hover:border-ember hover:text-ember"
        }`}
      >
        {state === "on" ? <Bell size={13} aria-hidden /> : <BellOff size={13} aria-hidden />}
        {busy ? "Working…" : state === "on" ? "Notifications on" : "Enable notifications"}
      </button>
      {message && <span className="max-w-[260px] text-[0.6rem] leading-relaxed text-amber-300">{message}</span>}
    </div>
  );
}
