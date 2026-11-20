"use client";

import { useState } from "react";
import Image from "next/image";
import { Car } from "lucide-react";

interface Props {
  src?: string | null;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}

export function CoverImage({ src, alt, sizes, className, priority }: Props) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(90%_80%_at_50%_30%,#164e63_0%,#09090b_80%)]">
        <Car className="size-12 text-white/20" aria-hidden />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}
