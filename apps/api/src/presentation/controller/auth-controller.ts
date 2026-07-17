import { Elysia, t } from "elysia";
import { LoginUseCase } from "../../application/use-case/login";
import { RegisterUseCase } from "../../application/use-case/register";
import { RefreshTokenUseCase } from "../../application/use-case/refresh-token";
import { RefreshToken } from "../../domain/entity/refresh-token";
import type { IUserRepository } from "../../domain/port/user-repository";
import type { IAuthRepository } from "../../domain/port/auth-repository";
import { db } from "../../infrastructure/database/model";

const REFRESH_TOKEN_DAYS = 7;
const COOKIE_SECURE = process.env.NODE_ENV === "production";

function hashToken(token: string): Promise<string> {
  return crypto.subtle
    .digest("SHA-256", new TextEncoder().encode(token))
    .then((h) => Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, "0")).join(""));
}

function setCookie(cookie: any, name: string, value: string, opts: Record<string, any>) {
  if (cookie[name]?.set) {
    cookie[name].set({ value, ...opts });
  }
}

function clearCookie(cookie: any, name: string, path: string) {
  if (cookie[name]?.set) {
    cookie[name].set({ value: "", maxAge: 0, path });
  }
}

export function authController(userRepo: IUserRepository, authRepo: IAuthRepository) {
  const loginUseCase = new LoginUseCase(userRepo, authRepo);
  const registerUseCase = new RegisterUseCase(userRepo, authRepo);
  const refreshTokenUseCase = new RefreshTokenUseCase(userRepo, authRepo);

  function signTokens(accessJwt: any, refreshJwt: any) {
    return async (userId: string, email: string) => {
      const jti = crypto.randomUUID();
      const [accessToken, refreshTokenJwt] = await Promise.all([
        accessJwt.sign({ sub: userId, email, type: "access" }),
        refreshJwt.sign({ sub: userId, jti, type: "refresh" }),
      ]);

      await authRepo.createRefreshToken(
        new RefreshToken({
          id: jti,
          userId,
          tokenHash: await hashToken(refreshTokenJwt),
          expiresAt: new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000),
        }),
      );

      return { accessToken, refreshToken: refreshTokenJwt, jti };
    };
  }

  return new Elysia({ prefix: "/auth" })
    .post(
      "/register",
      async (ctx: any) => {
        const result = await registerUseCase.execute(
          ctx.body,
          signTokens(ctx.accessJwt, ctx.refreshJwt),
        );
        setCookie(ctx.cookie, "access_token", result.accessToken, {
          httpOnly: true, sameSite: "lax", secure: COOKIE_SECURE, path: "/", maxAge: 900,
        });
        setCookie(ctx.cookie, "refresh_token", result.refreshToken, {
          httpOnly: true, sameSite: "lax", secure: COOKIE_SECURE, path: "/auth", maxAge: REFRESH_TOKEN_DAYS * 24 * 60 * 60,
        });
        return { user: result.user };
      },
      {
        body: t.Object({
          email: db.insert.user.email,
          name: db.insert.user.name,
          password: t.String({ minLength: 8 }),
        }),
        detail: { tags: ["Auth"], summary: "Register a new user" },
      },
    )
    .post(
      "/login",
      async (ctx: any) => {
        const result = await loginUseCase.execute(
          ctx.body,
          signTokens(ctx.accessJwt, ctx.refreshJwt),
        );
        setCookie(ctx.cookie, "access_token", result.accessToken, {
          httpOnly: true, sameSite: "lax", secure: COOKIE_SECURE, path: "/", maxAge: 900,
        });
        setCookie(ctx.cookie, "refresh_token", result.refreshToken, {
          httpOnly: true, sameSite: "lax", secure: COOKIE_SECURE, path: "/auth", maxAge: REFRESH_TOKEN_DAYS * 24 * 60 * 60,
        });
        return { user: result.user };
      },
      {
        body: t.Object({
          email: t.String({ format: "email" }),
          password: t.String(),
        }),
        detail: { tags: ["Auth"], summary: "Login with email and password" },
      },
    )
    .post(
      "/refresh",
      async (ctx: any) => {
        const token = ctx.cookie.refresh_token?.value;
        if (!token) throw new Error("No refresh token provided");

        const payload = await ctx.refreshJwt.verify(token);
        if (!payload || payload.type !== "refresh") throw new Error("Invalid refresh token");

        const result = await refreshTokenUseCase.execute(
          { userId: payload.sub, refreshTokenId: payload.jti },
          signTokens(ctx.accessJwt, ctx.refreshJwt),
        );
        setCookie(ctx.cookie, "access_token", result.accessToken, {
          httpOnly: true, sameSite: "lax", secure: COOKIE_SECURE, path: "/", maxAge: 900,
        });
        setCookie(ctx.cookie, "refresh_token", result.refreshToken, {
          httpOnly: true, sameSite: "lax", secure: COOKIE_SECURE, path: "/auth", maxAge: REFRESH_TOKEN_DAYS * 24 * 60 * 60,
        });
        return { user: result.user };
      },
      {
        detail: { tags: ["Auth"], summary: "Refresh access token" },
      },
    )
    .post(
      "/logout",
      async (ctx: any) => {
        const token = ctx.cookie.refresh_token?.value;
        if (token) {
          const payload = await ctx.refreshJwt.verify(token);
          if (payload?.jti) await authRepo.revokeRefreshToken(payload.jti);
        }
        clearCookie(ctx.cookie, "access_token", "/");
        clearCookie(ctx.cookie, "refresh_token", "/auth");
        return { success: true };
      },
      {
        detail: { tags: ["Auth"], summary: "Logout and revoke refresh token" },
      },
    )
    .guard(
      {
        async beforeHandle(ctx: any) {
          const token = ctx.cookie.access_token?.value;
          if (!token) {
            ctx.set.status = 401;
            return { error: "Unauthorized" };
          }
          const payload = await ctx.accessJwt.verify(token);
          if (!payload || payload.type !== "access") {
            ctx.set.status = 401;
            return { error: "Invalid token" };
          }
          ctx.request.userId = payload.sub;
        },
      },
      (app) =>
        app.get("/me", async (ctx: any) => {
          const user = await userRepo.findById(ctx.request.userId);
          if (!user) throw new Error("User not found");
          return { id: user.id, email: user.email.value, name: user.name };
        }),
    );
}
