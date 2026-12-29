import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
const SECTIONS = new Set(["gate", "fence", "estimate"]);

/**
 * Прокси на backend outbox: POST /api/v1/leads → запись в таблицу leads
 * (status='pending'), дальше OutboxWorker доставляет на email + Telegram.
 */
export async function POST(req: Request) {
  let body: {
    refId?: string;
    section?: string;
    phone?: string;
    name?: string;
    city?: string;
    payload?: Record<string, unknown>;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }

  const section = body.section ?? "";
  const phone = (body.phone ?? "").trim();
  if (!SECTIONS.has(section) || phone.length < 5) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const refId =
    (body.refId ?? "").trim().slice(0, 40) ||
    `TIOR-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  try {
    const res = await fetch(`${API_BASE}/api/v1/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        refId,
        section,
        phone: phone.slice(0, 40),
        name: body.name?.trim().slice(0, 120) || undefined,
        city: body.city?.trim().slice(0, 120) || undefined,
        payload: body.payload ?? {},
      }),
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(data, { status: res.status });
    }
    return NextResponse.json({ ok: true, refId: data.refId ?? refId });
  } catch {
    return NextResponse.json({ error: "backend unavailable" }, { status: 502 });
  }
}
