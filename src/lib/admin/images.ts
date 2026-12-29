import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import sharp from "sharp";
import { darkenImageBuffer, isDarkMonolithImage } from "@/lib/image-darken";
import type { AdminVariantImageInput } from "./types";

const PUBLIC_DIR = path.resolve(process.cwd(), "public");

async function toWebp(input: Buffer): Promise<Buffer> {
  return sharp(input)
    .rotate()
    .resize({
      width: 1400,
      height: 1400,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 85 })
    .toBuffer();
}

async function processImage(raw: Buffer, darken: boolean | undefined): Promise<Buffer> {
  if (darken && !(await isDarkMonolithImage(raw))) {
    return darkenImageBuffer(raw);
  }
  return toWebp(raw);
}

function resolvePublicFile(publicPath: string): string {
  const clean = publicPath.replace(/^\/+/, "");
  const full = path.resolve(PUBLIC_DIR, clean);
  if (!full.startsWith(PUBLIC_DIR + path.sep)) {
    throw new Error("Недопустимый путь к изображению");
  }
  return full;
}

export type ResolvedVariantImage =
  | { action: "keep" }
  | { action: "set"; blob: Buffer | null; imageUrl: string };

export async function resolveVariantImage(
  input: AdminVariantImageInput | undefined
): Promise<ResolvedVariantImage> {
  if (!input || input.mode === "keep") return { action: "keep" };
  if (input.mode === "none") return { action: "set", blob: null, imageUrl: "" };

  if (input.mode === "file" || (input.mode === "url" && input.url?.trim().startsWith("/"))) {
    const reference =
      input.mode === "file" ? input.file?.trim() : input.url?.trim();
    if (!reference) throw new Error("Не указан путь к изображению");
    const full = resolvePublicFile(reference);
    let raw: Buffer;
    try {
      raw = await readFile(full);
    } catch {
      throw new Error(`Файл изображения не найден: ${reference}`);
    }
    const blob = await processImage(raw, input.darken ?? true);
    const imageUrl = reference.startsWith("/") ? reference : `/${reference}`;
    return { action: "set", blob, imageUrl };
  }

  if (input.mode === "url") {
    const url = input.url?.trim();
    if (!url) throw new Error("Не указан URL изображения");
    let response: Response;
    try {
      response = await fetch(url, {
        signal: AbortSignal.timeout(15000),
        redirect: "follow",
      });
    } catch {
      throw new Error("Не удалось загрузить изображение по ссылке");
    }
    if (!response.ok) {
      throw new Error(`Не удалось загрузить изображение (${response.status})`);
    }
    const raw = Buffer.from(await response.arrayBuffer());
    const blob = await processImage(raw, input.darken ?? true);
    return { action: "set", blob, imageUrl: url };
  }

  return { action: "keep" };
}

export async function saveUploadedImage(opts: {
  file: File;
  bucket: "product" | "collection";
  folder?: string;
  name?: string;
  darken?: boolean;
}): Promise<{ path: string }> {
  if (!opts.file.type.startsWith("image/")) {
    throw new Error("Файл должен быть изображением");
  }
  const raw = Buffer.from(await opts.file.arrayBuffer());
  const blob = await processImage(raw, opts.darken ?? true);

  let targetDir: string;
  let publicPrefix: string;
  if (opts.bucket === "collection") {
    targetDir = path.join(PUBLIC_DIR, "images", "fences", "collections");
    publicPrefix = "/images/fences/collections";
  } else {
    const safeFolder =
      (opts.folder ?? "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 48) || "admin";
    targetDir = path.join(PUBLIC_DIR, "images", "products", safeFolder);
    publicPrefix = `/images/products/${safeFolder}`;
  }

  const base =
    (opts.name ?? "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "image";
  const filename = `${base}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}.webp`;

  await mkdir(targetDir, { recursive: true });
  await writeFile(path.join(targetDir, filename), blob);

  return { path: `${publicPrefix}/${filename}` };
}
