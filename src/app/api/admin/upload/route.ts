import { NextResponse } from "next/server";
import sharp from "sharp";
import { getSession } from "@/lib/auth/session";
import { saveImage } from "@/lib/storage";

export const runtime = "nodejs";

const MAX_BYTES = 4 * 1024 * 1024; // лимит тела запроса на Vercel: 4,5 МБ
const ALLOWED_FORMATS = ["jpeg", "png", "webp", "avif"];

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  if (!(await getSession()))
    return fail("Сессия истекла. Войдите заново.", 401);

  // дополнительно к SameSite=Strict: запрос должен прийти с нашего же сайта
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host && new URL(origin).host !== host)
    return fail("Запрещено", 403);

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return fail("Файл не передан", 400);
  if (file.size === 0 || file.size > MAX_BYTES)
    return fail("Файл слишком большой (максимум 4 МБ)", 413);

  const input = Buffer.from(await file.arrayBuffer());

  try {
    const image = sharp(input, { limitInputPixels: 50_000_000 });
    const meta = await image.metadata();
    if (!meta.format || !ALLOWED_FORMATS.includes(meta.format)) {
      return fail("Допустимы JPG, PNG, WebP и AVIF", 415);
    }

    const output = await image
      .rotate() // учитываем ориентацию из EXIF
      .resize({
        width: 2400,
        height: 2400,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer();

    return NextResponse.json({ url: await saveImage(output) });
  } catch (e) {
    console.error("[upload]", e);
    return fail("Не удалось обработать изображение", 415);
  }
}
