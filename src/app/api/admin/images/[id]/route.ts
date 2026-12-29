import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { isAdmin } from "@/lib/admin/session";

export const dynamic = "force-dynamic";

interface ImageRow {
  image_blob: Buffer | null;
  image_url: string;
}

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const [row] = await sql<ImageRow[]>`
    SELECT image_blob, image_url FROM product_variants WHERE id = ${id}
  `;
  if (!row) {
    return NextResponse.json({ error: "Изображение не найдено" }, { status: 404 });
  }
  if (row.image_blob) {
    return new NextResponse(new Uint8Array(row.image_blob), {
      status: 200,
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "no-store",
      },
    });
  }
  if (row.image_url) {
    const target = row.image_url.startsWith("/")
      ? new URL(row.image_url, req.url)
      : row.image_url;
    return NextResponse.redirect(target);
  }
  return NextResponse.json({ error: "Изображение не найдено" }, { status: 404 });
}
