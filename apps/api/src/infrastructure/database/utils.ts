import { Kind, type TObject } from "@sinclair/typebox";
import { createInsertSchema, createSelectSchema, type BuildSchema } from "drizzle-typebox";
import type { Table } from "drizzle-orm";

type Spread<
  T extends TObject | Table,
  Mode extends "select" | "insert" | undefined,
> = T extends TObject<infer Fields>
  ? { [K in keyof Fields]: Fields[K] }
  : T extends Table
    ? Mode extends "select"
      ? BuildSchema<"select", T["_"]["columns"], undefined>["properties"]
      : Mode extends "insert"
        ? BuildSchema<"insert", T["_"]["columns"], undefined>["properties"]
        : {}
    : {};

export function spread<
  T extends TObject | Table,
  Mode extends "select" | "insert" | undefined,
>(schema: T, mode?: Mode): Spread<T, Mode> {
  const newSchema: Record<string, unknown> = {};

  let resolved: TObject;
  if (mode === "insert" || mode === "select") {
    if (Kind in schema) {
      resolved = schema as TObject;
    } else {
      resolved = (mode === "insert"
        ? createInsertSchema(schema)
        : createSelectSchema(schema)) as TObject;
    }
  } else {
    if (!(Kind in schema)) throw new Error("Expect a schema");
    resolved = schema as TObject;
  }

  for (const key of Object.keys(resolved.properties)) {
    newSchema[key] = resolved.properties[key];
  }

  return newSchema as any;
}

export function spreads<
  T extends Record<string, TObject | Table>,
  Mode extends "select" | "insert" | undefined,
>(models: T, mode?: Mode): { [K in keyof T]: Spread<T[K], Mode> } {
  const newSchema: Record<string, unknown> = {};
  for (const key of Object.keys(models)) {
    newSchema[key] = spread(models[key]!, mode);
  }
  return newSchema as any;
}
