export const env = {
  DATABASE_URL: process.env.DATABASE_URL!,
  PORT: parseInt(process.env.PORT ?? "3000", 10),
  ACCESS_JWT_SECRET: process.env.ACCESS_JWT_SECRET!,
  REFRESH_JWT_SECRET: process.env.REFRESH_JWT_SECRET!,
};

export function assertEnv(): void {
  const missing: string[] = [];
  if (!env.DATABASE_URL) missing.push("DATABASE_URL");
  if (!env.ACCESS_JWT_SECRET) missing.push("ACCESS_JWT_SECRET");
  if (!env.REFRESH_JWT_SECRET) missing.push("REFRESH_JWT_SECRET");
  if (missing.length) throw new Error(`Missing env vars: ${missing.join(", ")}`);
}
