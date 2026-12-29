"use client";

import { useEffect, useRef } from "react";
import {
  ORNAMENT_HEIGHT,
  ORNAMENT_WIDTH,
  ORNAMENT_BY_KEY,
  createOrnamentCanvas,
  type OrnamentKey,
} from "@/lib/metalita/ornaments";

/**
 * 2D specimen of a laser-cut METAlita panel.
 * Copper backlight sits behind the transparent cutouts of the canvas.
 */
export function OrnamentPlate({
  ornament,
  className = "",
  priority = false,
}: {
  ornament: OrnamentKey;
  className?: string;
  priority?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const target = canvasRef.current;
    if (!target) return;
    const source = createOrnamentCanvas(ornament, "preview");
    const ctx = target.getContext("2d");
    if (!ctx) return;
    target.width = ORNAMENT_WIDTH;
    target.height = ORNAMENT_HEIGHT;
    ctx.clearRect(0, 0, target.width, target.height);
    ctx.drawImage(source, 0, 0);
  }, [ornament]);

  const meta = ORNAMENT_BY_KEY[ornament];

  return (
    <div className={`relative isolate overflow-hidden ${className}`}>
      {/* Deep studio backdrop */}
      <div className="absolute inset-0 bg-[#0a0a0c]" />
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      {/* Copper backlight blooming through the negative space */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(58% 46% at 54% 42%, rgba(224,122,34,0.55) 0%, rgba(224,122,34,0.18) 42%, rgba(224,122,34,0) 74%)",
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center p-[9%]">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Панель METAlita, орнамент «${meta.label}»`}
          className="h-full w-full object-contain drop-shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
          style={{ aspectRatio: `${ORNAMENT_WIDTH} / ${ORNAMENT_HEIGHT}` }}
        />
      </div>
      {/* Soft edge vignette */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(8,8,10,0.78)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-[#0a0a0c]/90 to-transparent" />
    </div>
  );
}
