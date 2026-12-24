import { setVapidDetails } from "web-push";
export function pushConfig() {
  const publicKey = process.env.VAPID_PUBLIC_KEY || process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!publicKey || !privateKey || !subject) return null;
  try {
    setVapidDetails(subject, publicKey, privateKey);
    return { publicKey, privateKey, subject };
  } catch { return null; }
}
