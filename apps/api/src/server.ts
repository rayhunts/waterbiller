import { Elysia } from "elysia";
import { createDb } from "./infrastructure/database/client";
import { DrizzleUserRepo } from "./infrastructure/repository/drizzle-user-repo";
import { userController } from "./presentation/controller/user-controller";
import { errorHandler } from "./presentation/middleware/error-handler";
import { assertEnv } from "./infrastructure/config/env";

export function createApp() {
  assertEnv();

  const db = createDb();
  const userRepo = new DrizzleUserRepo(db as any);

  return new Elysia()
    .use(errorHandler)
    .use(userController(userRepo))
    .get("/health", () => ({ status: "ok" }));
}
