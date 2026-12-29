import { sql } from "@/lib/db";

export interface LeadDayCount {
  day: string; // YYYY-MM-DD
  count: number;
}

let ensured = false;

/** Страховка на случай, если админка открылась до первого старта backend'а. */
async function ensureTable() {
  if (ensured) return;
  await sql`
    CREATE TABLE IF NOT EXISTS leads (
      id bigserial PRIMARY KEY,
      ref_id text NOT NULL,
      section text NOT NULL,
      phone text NOT NULL,
      name text,
      city text,
      payload text NOT NULL DEFAULT '{}',
      status text NOT NULL DEFAULT 'pending',
      attempts integer NOT NULL DEFAULT 0,
      last_error text,
      created_at timestamptz NOT NULL DEFAULT now(),
      sent_at timestamptz
    )
  `;
  ensured = true;
}

export async function leadStats(days = 30): Promise<{
  total: number;
  last7: number;
  byDay: LeadDayCount[];
  bySection: { section: string; count: number }[];
}> {
  await ensureTable();
  const [totals] = await sql<{ total: number; last7: number }[]>`
    SELECT count(*)::int AS total,
           count(*) FILTER (WHERE created_at >= now() - interval '7 days')::int AS "last7"
    FROM leads
  `;
  const byDay = await sql<LeadDayCount[]>`
    SELECT to_char(created_at AT TIME ZONE 'Europe/Minsk', 'YYYY-MM-DD') AS day,
           count(*)::int AS count
    FROM leads
    WHERE created_at >= now() - (${days} || ' days')::interval
    GROUP BY 1
    ORDER BY 1
  `;
  const bySection = await sql<{ section: string; count: number }[]>`
    SELECT section, count(*)::int AS count
    FROM leads
    GROUP BY section
    ORDER BY count DESC
  `;
  return { total: totals?.total ?? 0, last7: totals?.last7 ?? 0, byDay, bySection };
}
