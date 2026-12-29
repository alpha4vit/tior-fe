import postgres from "postgres";

const DATABASE_URL =
  process.env.DATABASE_URL ?? "postgresql://tior:tior@localhost:5434/tior";

const globalForDb = globalThis as unknown as { __tiorSql?: postgres.Sql };

export const sql = globalForDb.__tiorSql ?? postgres(DATABASE_URL, { max: 5 });

if (process.env.NODE_ENV !== "production") globalForDb.__tiorSql = sql;
