export function mediaUrl(path: string) {
  if (!path) return path;
  if (path.startsWith("/api/media/")) return path;
  if (path.startsWith("/brands/") || path.startsWith("/icons/")) {
    return `/api/media${path}`;
  }
  return path;
}

export function mediaIdFromPath(path: string) {
  return path.replace(/^\/+/, "");
}
