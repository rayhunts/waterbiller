import { drizzle } from "drizzle-orm/bun-sql";
import { SQL } from "bun";
import * as schema from "./schema";
import { env } from "../config/env";

let _db: ReturnType<typeof drizzle> | null = null;

export function createDb() {
  if (_db) return _db;

  const client = new SQL(env.DATABASE_URL);
  _db = drizzle(client, { schema });
  return _db;
}
