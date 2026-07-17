import type { BunSQLDatabase } from "drizzle-orm/bun-sql";
import { eq } from "drizzle-orm";
import type { IUserRepository } from "../../domain/port/user-repository";
import { User } from "../../domain/entity/user";
import { Email } from "../../domain/value-object/email";
import { users } from "../database/schema/user";
import type * as schema from "../database/schema";

export class DrizzleUserRepo implements IUserRepository {
  constructor(private readonly db: BunSQLDatabase<typeof schema>) {}

  async create(user: User): Promise<User> {
    const row = await this.db.insert(users).values({
      id: user.id,
      email: user.email.value,
      name: user.name,
      passwordHash: user.passwordHash,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }).returning();

    return this.toDomain(row[0]!);
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return row[0] ? this.toDomain(row[0]!) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.db.select().from(users).where(eq(users.email, email)).limit(1);
    return row[0] ? this.toDomain(row[0]!) : null;
  }

  async list(): Promise<User[]> {
    const rows = await this.db.select().from(users);
    return rows.map((r) => this.toDomain(r));
  }

  private toDomain(row: typeof users.$inferSelect): User {
    return new User({
      id: row.id,
      email: Email.create(row.email),
      name: row.name,
      passwordHash: row.passwordHash,
      createdAt: row.createdAt ?? undefined,
      updatedAt: row.updatedAt ?? undefined,
    });
  }
}
