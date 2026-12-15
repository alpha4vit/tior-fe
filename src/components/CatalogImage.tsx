"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

const FALLBACK_SRC = "/images/placeholder.jpeg";

/**
 * next/image wrapper that falls back to the TIOR blueprint placeholder
 * whenever the remote image fails to load (404, hotlink block, etc.).
 */
export function CatalogImage({ src, alt, ...rest }: ImageProps) {
  const [failedSrc, setFailedSrc] = useState<ImageProps["src"] | null>(null);
  const current = failedSrc === src ? FALLBACK_SRC : src;

  return (
    <Image
      {...rest}
      src={current}
      alt={alt}
      onError={() => setFailedSrc(src)}
    />
  );
}
