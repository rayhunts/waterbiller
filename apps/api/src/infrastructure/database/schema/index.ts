import { users } from "./user";
import { refreshTokens } from "./refresh-token";

export { users, refreshTokens };

export const table = { users, refreshTokens } as const;
export type Table = typeof table;
