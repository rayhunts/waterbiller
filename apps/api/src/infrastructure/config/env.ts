import postgres from "postgres";

export const env = {
  DATABASE_URL: process.env.DATABASE_URL!,
  PORT: parseInt(process.env.PORT ?? "3000", 10),
};

export function assertEnv(): void {
  if (!env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }
}
