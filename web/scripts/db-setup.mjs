// Creates the comment tables in an empty database, or brings existing ones up to
// date. Comments already there are kept.
//   npm run db:setup          local, from .env.development.local
//   npm run db:setup -- live  Neon, from .env.local
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import pg from "pg";

const live = process.argv[2] === "live";
const env = parseEnv(readFileSync(live ? ".env.local" : ".env.development.local", "utf8"));
const url = (env.DATABASE_URL_UNPOOLED ?? env.DATABASE_URL)?.replace("sslmode=require", "sslmode=verify-full");
if (!url) throw new Error("DATABASE_URL is missing.");
const db = new pg.Client({ connectionString: url });
await db.connect();
try {
  const { rows } = await db.query("select to_regclass('public.comments') is not null as there");
  if (rows[0].there) {
    await db.query(readFileSync("db/update.sql", "utf8"));
    console.log(`Tables in ${live ? "the live" : "the local"} database are up to date.`);
  } else {
    // One call is one transaction: all of it or none of it.
    await db.query(readFileSync("db/schema.sql", "utf8"));
    console.log(`Tables created in ${live ? "the live" : "the local"} database.`);
  }
} finally {
  await db.end();
}
