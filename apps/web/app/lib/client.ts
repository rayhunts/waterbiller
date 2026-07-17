import { treaty } from "@elysiajs/eden";
import type { App } from "../../../api/src/server";

export const client = treaty<App>("http://localhost:3000", {
  fetch: { credentials: "include" },
});
