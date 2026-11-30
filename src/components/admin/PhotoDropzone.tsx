"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { CoverImage } from "@/components/ui/CoverImage";

const MAX_SIDE = 2400;
const MAX_BYTES = 3.5 * 1024 * 1024; // лимит тела запроса на Vercel: 4,5 МБ

/** Уменьшает и конвертирует в WebP в браузере, чтобы фото с телефона (5–10 МБ) прошло по лимиту */
async function toWebp(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Браузер не поддерживает обработку изображений");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  for (const quality of [0.86, 0.78, 0.7, 0.6]) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", quality),
    );
    if (blob && blob.size <= MAX_BYTES) return blob;
  }
  throw new Error("Изображение слишком большое даже после сжатия");
}

interface Props {
  name: string;
  initial: string;
  error?: string;
}

export function PhotoDropzone({ name, initial, error }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const [url, setUrl] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  async function upload(file: File) {
    setLocalError(null);
    if (!file.type.startsWith("image/")) {
      setLocalError("Нужен файл изображения (JPG, PNG, WebP, AVIF)");
      return;
    }

    setBusy(true);
    try {
      const blob = await toWebp(file);
      const body = new FormData();
      body.append("file", blob, "photo.webp");

      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
      };
      if (!res.ok || !data.url)
        throw new Error(data.error ?? "Не удалось загрузить файл");
      setUrl(data.url);
    } catch (e) {
      setLocalError(
        e instanceof Error ? e.message : "Не удалось загрузить файл",
      );
    } finally {
      setBusy(false);
    }
  }

  const shownError = localError ?? error;

  return (
    <div>
      {/* в форму уходит только адрес готового файла */}
      <input type="hidden" name={name} value={url} />
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void upload(file);
          e.target.value = ""; // позволяет выбрать тот же файл повторно
        }}
      />

      <div
        role="button"
        tabIndex={0}
        aria-label="Загрузить фото: перетащите файл или нажмите"
        onClick={() => !busy && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (!busy) inputRef.current?.click();
          }
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          dragDepth.current += 1;
          setDragging(true);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={() => {
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (dragDepth.current === 0) setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          dragDepth.current = 0;
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file && !busy) void upload(file);
        }}
        className={`relative grid aspect-[3/2] cursor-pointer place-items-center overflow-hidden rounded-2xl border border-dashed transition focus-visible:ring-2 focus-visible:ring-accent ${
          dragging
            ? "border-accent bg-accent/10"
            : "border-white/20 bg-white/5 hover:border-white/40"
        }`}
      >
        {url && !busy ? (
          <CoverImage
            src={url}
            alt="Предпросмотр фото"
            sizes="480px"
            className="object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 p-6 text-center text-sm text-zinc-400">
            {busy ? (
              <Loader2 className="size-7 animate-spin text-accent" />
            ) : (
              <ImagePlus className="size-7 text-accent" />
            )}
            <p>{busy ? "Загружаем…" : "Перетащите фото сюда или нажмите"}</p>
            {!busy && (
              <p className="text-xs text-zinc-500">JPG, PNG, WebP, AVIF</p>
            )}
          </div>
        )}
      </div>

      {url && !busy && (
        <div className="mt-3 flex items-center gap-4 text-xs">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="text-zinc-300 transition hover:text-accent"
          >
            Заменить
          </button>
          <button
            type="button"
            onClick={() => setUrl("")}
            className="inline-flex items-center gap-1 text-zinc-400 transition hover:text-red-400"
          >
            <Trash2 className="size-3.5" aria-hidden />
            Убрать
          </button>
        </div>
      )}

      {shownError && (
        <p role="alert" className="mt-2 text-xs text-red-400">
          {shownError}
        </p>
      )}
    </div>
  );
}
