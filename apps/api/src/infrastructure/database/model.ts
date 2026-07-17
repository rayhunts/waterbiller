import { t } from "elysia";
import { createInsertSchema, createSelectSchema } from "drizzle-typebox";
import { table } from "./schema";
import { spreads } from "./utils";

export const db = {
  insert: spreads(
    {
      user: createInsertSchema(table.users, {
        email: t.String({ format: "email" }),
      }),
      refreshToken: createInsertSchema(table.refreshTokens),
    },
    "insert",
  ),
  select: spreads(
    {
      user: createSelectSchema(table.users, {
        email: t.String({ format: "email" }),
      }),
      refreshToken: createSelectSchema(table.refreshTokens),
    },
    "select",
  ),
} as const;
