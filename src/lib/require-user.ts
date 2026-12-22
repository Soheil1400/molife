import { getSession } from "./session";

export async function requireUser() {
  const session = await getSession();
  if (!session) {
    return null;
  }
  return session;
}
