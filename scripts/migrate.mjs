import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const dir = join(process.cwd(), "drizzle");
const files = readdirSync(dir)
  .filter((name) => name.endsWith(".sql"))
  .sort();

const sql = postgres(url, { max: 1, prepare: false });
try {
  for (const file of files) {
    await sql.unsafe(readFileSync(join(dir, file), "utf8"));
    console.log("applied", file);
  }
} finally {
  await sql.end();
}
