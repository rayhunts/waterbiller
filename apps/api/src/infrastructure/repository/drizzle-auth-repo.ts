import type { BunSQLDatabase } from "drizzle-orm/bun-sql";
import { eq } from "drizzle-orm";
import type { IAuthRepository } from "../../domain/port/auth-repository";
import { RefreshToken } from "../../domain/entity/refresh-token";
import { refreshTokens } from "../database/schema/refresh-token";
import type * as schema from "../database/schema";

export class DrizzleAuthRepo implements IAuthRepository {
  constructor(private readonly db: BunSQLDatabase<typeof schema>) {}

  async createRefreshToken(token: RefreshToken): Promise<RefreshToken> {
    const row = await this.db.insert(refreshTokens).values({
      id: token.id,
      userId: token.userId,
      tokenHash: token.tokenHash,
      expiresAt: token.expiresAt,
      createdAt: token.createdAt,
      revokedAt: token.revokedAt,
    }).returning();

    return this.toDomain(row[0]!);
  }

  async findById(id: string): Promise<RefreshToken | null> {
    const row = await this.db
      .select()
      .from(refreshTokens)
      .where(eq(refreshTokens.id, id))
      .limit(1);
    return row[0] ? this.toDomain(row[0]!) : null;
  }

  async findByTokenHash(tokenHash: string): Promise<RefreshToken | null> {
    const row = await this.db
      .select()
      .from(refreshTokens)
      .where(eq(refreshTokens.tokenHash, tokenHash))
      .limit(1);
    return row[0] ? this.toDomain(row[0]!) : null;
  }

  async revokeRefreshToken(id: string): Promise<void> {
    await this.db
      .update(refreshTokens)
      .set({ revokedAt: new Date() })
      .where(eq(refreshTokens.id, id));
  }

  async revokeAllUserRefreshTokens(userId: string): Promise<void> {
    await this.db
      .update(refreshTokens)
      .set({ revokedAt: new Date() })
      .where(eq(refreshTokens.userId, userId));
  }

  private toDomain(row: typeof refreshTokens.$inferSelect): RefreshToken {
    return new RefreshToken({
      id: row.id,
      userId: row.userId,
      tokenHash: row.tokenHash,
      expiresAt: row.expiresAt,
      createdAt: row.createdAt ?? undefined,
      revokedAt: row.revokedAt ?? undefined,
    });
  }
}
