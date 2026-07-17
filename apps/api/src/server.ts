import { Elysia } from "elysia";
import { jwt } from "@elysiajs/jwt";
import { swagger } from "@elysiajs/swagger";
import { cors } from "@elysiajs/cors";
import { createDb } from "./infrastructure/database/client";
import { DrizzleUserRepo } from "./infrastructure/repository/drizzle-user-repo";
import { DrizzleAuthRepo } from "./infrastructure/repository/drizzle-auth-repo";
import { userController } from "./presentation/controller/user-controller";
import { authController } from "./presentation/controller/auth-controller";
import { assertEnv, env } from "./infrastructure/config/env";

const AUTH_ERRORS = [
  "Invalid email or password",
  "Invalid refresh token",
  "Invalid or expired refresh token",
  "No refresh token provided",
  "Unauthorized",
  "Invalid token",
];

export type App = ReturnType<typeof createApp>;

export function createApp() {
  assertEnv();

  const db = createDb();
  const userRepo = new DrizzleUserRepo(db as any);
  const authRepo = new DrizzleAuthRepo(db as any);

  return new Elysia()
    .onError(({ error, set, code }) => {
      if (code === "VALIDATION") {
        set.status = 400;
        return { error: "Validation error" };
      }

      if (!(error instanceof Error)) {
        set.status = 500;
        return { error: "Internal server error" };
      }

      if (error.message.includes("already exists")) {
        set.status = 409;
        return { error: error.message };
      }

      if (AUTH_ERRORS.includes(error.message)) {
        set.status = 401;
        return { error: error.message };
      }

      if (error.message.startsWith("Invalid email:")) {
        set.status = 400;
        return { error: error.message };
      }

      if (error.message === "User not found") {
        set.status = 404;
        return { error: error.message };
      }

      set.status = 500;
      return { error: error.message || "Internal server error" };
    })
    .use(
      cors({
        origin: "http://localhost:5173",
        credentials: true,
      }),
    )
    .use(
      jwt({
        name: "accessJwt",
        secret: env.ACCESS_JWT_SECRET,
        exp: "15m",
      }),
    )
    .use(
      jwt({
        name: "refreshJwt",
        secret: env.REFRESH_JWT_SECRET,
        exp: "7d",
      }),
    )
    .use(
      swagger({
        path: "/docs",
        documentation: {
          info: { title: "Waterbiller API", version: "1.0.0" },
          tags: [{ name: "Auth", description: "Authentication endpoints" }],
        },
      }),
    )
    .use(userController(userRepo))
    .use(authController(userRepo, authRepo))
    .get("/health", () => ({ status: "ok" }));
}
