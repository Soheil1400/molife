import { api } from "@/utils/client";
import type { Locale } from "@/model/constants";

export function supportsPush() {
  return typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}
function decodeKey(key: string) {
  const value = atob(key.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(key.length / 4) * 4, "="));
  return Uint8Array.from(value, (character) => character.charCodeAt(0));
}
async function currentSubscription() {
  if (!supportsPush()) return null;
  const registration = await navigator.serviceWorker.getRegistration("/");
  return registration?.pushManager.getSubscription() ?? null;
}

export async function pushEnabled() {
  const sub = await currentSubscription();
  if (!sub || Notification.permission !== "granted") return false;
  const response = await api<{ enabled: boolean }>("/api/notifications/subscription", {
    method: "POST", body: JSON.stringify({ action: "status", endpoint: sub.endpoint }),
  });
  return response.enabled;
}

export async function enablePush(locale: Locale) {
  if (!supportsPush()) throw new Error("push_unsupported");
  const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  if (permission !== "granted") throw new Error("push_permission");
  const { publicKey } = await api<{ publicKey: string | null }>("/api/notifications/subscription");
  if (!publicKey) throw new Error("push_not_configured");
  await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
  const registration = await navigator.serviceWorker.ready;
  let sub = (await registration.pushManager.getSubscription()) ?? await registration.pushManager.subscribe({
    userVisibleOnly: true, applicationServerKey: decodeKey(publicKey),
  });
  try {
    await api("/api/notifications/subscription", { method: "POST", body: JSON.stringify({ ...sub.toJSON(), locale }) });
  } catch (error) {
    if (!(error instanceof Error) || error.message !== "push_owned") throw error;
    // A previous account owned the browser endpoint. Rotate the device subscription instead of transferring ownership.
    await sub.unsubscribe();
    sub = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: decodeKey(publicKey) });
    await api("/api/notifications/subscription", { method: "POST", body: JSON.stringify({ ...sub.toJSON(), locale }) });
  }
}

export async function disablePush() {
  const sub = await currentSubscription();
  if (!sub) return;
  try {
    await api("/api/notifications/subscription", { method: "DELETE", body: JSON.stringify({ endpoint: sub.endpoint }) });
  } finally { await sub.unsubscribe(); }
}

export function pushError(error: unknown, locale: Locale) {
  const code = error instanceof Error ? error.message : "";
  const fa = locale === "fa";
  if (code === "push_unsupported") return fa ? "اعلان وب در این مرورگر پشتیبانی نمی‌شود. در آیفون، برنامه را به صفحهٔ اصلی اضافه کنید." : "Web push is unsupported. On iPhone, install the app to your Home Screen.";
  if (code === "push_permission") return fa ? "اجازه اعلان را از تنظیمات مرورگر فعال کنید." : "Enable notification permission in your browser.";
  if (code === "push_not_configured") return fa ? "کلیدهای اعلان هنوز روی سرور تنظیم نشده‌اند." : "Push keys have not been configured on the server.";
  return fa ? "عملیات اعلان انجام نشد. دوباره تلاش کنید." : "Notification request failed. Try again.";
}
