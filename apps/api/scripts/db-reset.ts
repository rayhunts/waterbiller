import { $, SQL } from "bun";

const url = new URL(process.env.DATABASE_URL!);
const dbName = url.pathname.replace("/", "");
url.pathname = "/postgres";

const sql = new SQL(url.toString());
await sql.execute(`DROP DATABASE IF EXISTS "${dbName}" WITH (FORCE)`);
await sql.execute(`CREATE DATABASE "${dbName}"`);
sql.close();

await $`bun run db:migrate`.cwd(`${import.meta.dir}/..`);
