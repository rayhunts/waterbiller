import { users } from "./user";

export { users };

export const table = { users } as const;
export type Table = typeof table;
