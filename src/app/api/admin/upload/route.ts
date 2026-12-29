import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin/session";
import { saveUploadedImage } from "@/lib/admin/images";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Файл не передан" }, { status: 400 });
  }
  if (file.size > 15 * 1024 * 1024) {
    return NextResponse.json({ error: "Файл больше 15 МБ" }, { status: 413 });
  }
  const bucket =
    form?.get("bucket") === "collection" ? "collection" : "product";
  const folder = (form?.get("folder") as string | null) ?? undefined;
  const name = (form?.get("name") as string | null) ?? undefined;
  const darken = form?.get("darken") === "true";
  try {
    const result = await saveUploadedImage({
      file,
      bucket,
      folder,
      name,
      darken,
    });
    return NextResponse.json(result, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Не удалось загрузить изображение" },
      { status: 400 }
    );
  }
}
