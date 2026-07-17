import { Elysia } from "elysia";

export const errorHandler = new Elysia().onError(({ error, set }) => {
  if (!(error instanceof Error)) {
    set.status = 500;
    return { error: "Internal server error" };
  }

  if (error.message.includes("already exists")) {
    set.status = 409;
    return { error: error.message };
  }

  if (error.message.startsWith("Invalid email")) {
    set.status = 400;
    return { error: error.message };
  }

  if (error.message === "User not found") {
    set.status = 404;
    return { error: error.message };
  }

  set.status = 500;
  return { error: "Internal server error" };
});
