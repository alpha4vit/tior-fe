"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

interface AdminImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
}

export function AdminImage({ src, alt, className = "" }: AdminImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-1 bg-[#0D0D0F] ${className}`}
      >
        <ImageOff size={18} strokeWidth={1.25} className="text-white/25" />
        <span className="font-mono text-[9px] uppercase tracking-wider text-white/25">
          нет фото
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailedSrc(src)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
