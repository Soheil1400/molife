import { getMediaAsset } from "@/server/media-catalog";
import { mediaIdFromPath } from "@/utils/media";

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const id = mediaIdFromPath(path.join("/"));
  if (!id || id.includes("..") || !(id.startsWith("brands/") || id.startsWith("icons/"))) {
    return new Response("Not found", { status: 404 });
  }

  const asset = await getMediaAsset(id);
  if (!asset) return new Response("Not found", { status: 404 });

  return new Response(Buffer.from(asset.bytes), {
    headers: {
      "Content-Type": asset.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
