import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "@/db/schema";

type Db = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { __chatDb?: Db };

export const dbConfigured = () => Boolean(process.env.DATABASE_URL);

/** Lazy connection to the Postgres from DATABASE_URL; null when it is not configured. */
export function getDb(): Db | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  globalForDb.__chatDb ??= drizzle(postgres(url, { max: 5, prepare: false }), { schema });
  return globalForDb.__chatDb;
}
