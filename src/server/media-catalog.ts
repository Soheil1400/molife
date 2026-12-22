import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/server/prisma";

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

let seedPromise: Promise<void> | null = null;

async function collectFiles(dir: string, prefix: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const relative = `${prefix}/${entry.name}`;
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(path.join(dir, entry.name), relative)));
      continue;
    }
    if (MIME_BY_EXT[path.extname(entry.name).toLowerCase()]) {
      files.push(relative);
    }
  }
  return files;
}

async function seedMediaAssets() {
  const roots = [
    { dir: path.join(process.cwd(), "public/brands"), prefix: "brands" },
    { dir: path.join(process.cwd(), "public/icons"), prefix: "icons" },
  ];
  const ids: string[] = [];
  for (const root of roots) {
    ids.push(...(await collectFiles(root.dir, root.prefix)));
  }

  const existing = new Set(
    (await prisma.mediaAsset.findMany({ select: { id: true } })).map((item) => item.id),
  );
  const missing = ids.filter((id) => !existing.has(id));
  if (missing.length === 0) return;

  const rows = await Promise.all(
    missing.map(async (id) => {
      const bytes = await readFile(path.join(process.cwd(), "public", id));
      return {
        id,
        mime: MIME_BY_EXT[path.extname(id).toLowerCase()] ?? "application/octet-stream",
        bytes,
      };
    }),
  );

  await prisma.mediaAsset.createMany({ data: rows, skipDuplicates: true });
}

export async function ensureMediaSeeded() {
  if (!seedPromise) {
    seedPromise = seedMediaAssets().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  await seedPromise;
}

export async function getMediaAsset(id: string) {
  await ensureMediaSeeded();
  return prisma.mediaAsset.findUnique({ where: { id } });
}
