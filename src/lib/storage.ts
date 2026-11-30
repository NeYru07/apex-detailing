import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";

const BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";
const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "public", "portfolio", "uploads");
const LOCAL_UPLOAD_URL = /^\/portfolio\/uploads\/[a-f0-9-]{36}\.webp$/;
const MANUAL_FILE_URL = /^\/portfolio\/[a-z0-9][a-z0-9._-]{0,80}\.(?:jpe?g|png|webp|avif)$/;

/** Какие значения imageUrl вообще допустимы в БД: пусто, файл из public/portfolio или наш Blob */
export function isAllowedImageUrl(value: string): boolean {
  if (value === "") return true;
  if (value.startsWith("/")) return MANUAL_FILE_URL.test(value) || LOCAL_UPLOAD_URL.test(value);

  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(BLOB_HOST_SUFFIX) &&
      url.hostname.length > BLOB_HOST_SUFFIX.length &&
      /^\/portfolio\/[A-Za-z0-9._-]+\.webp$/.test(url.pathname) &&
      url.search === ""
    );
  } catch {
    return false;
  }
}

/** Сохраняет уже обработанное изображение и возвращает адрес для БД */
export async function saveImage(data: Buffer): Promise<string> {
  const name = `${randomUUID()}.webp`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`portfolio/${name}`, data, {
      access: "public",
      contentType: "image/webp",
      addRandomSuffix: true,
      cacheControlMaxAge: 60 * 60 * 24 * 365,
    });
    return blob.url;
  }

  if (process.env.NODE_ENV !== "production") {
    await mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
    await writeFile(path.join(LOCAL_UPLOAD_DIR, name), data);
    return `/portfolio/uploads/${name}`;
  }

  throw new Error("Хранилище изображений не настроено (нет BLOB_READ_WRITE_TOKEN)");
}

/** Удаляет только загруженные через админку файлы; положенные в public вручную не трогает */
export async function deleteImage(value: string): Promise<void> {
  try {
    if (LOCAL_UPLOAD_URL.test(value)) {
      await unlink(path.join(LOCAL_UPLOAD_DIR, path.basename(value)));
    } else if (value.startsWith("https://") && isAllowedImageUrl(value)) {
      await del(value);
    }
  } catch (e) {
    console.error("[storage] не удалось удалить файл", value, e);
  }
}