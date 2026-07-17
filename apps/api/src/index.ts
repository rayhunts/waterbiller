import { createApp } from "./server";
import { env } from "./infrastructure/config/env";

const app = createApp().listen(env.PORT);

console.log(`Server running at http://localhost:${env.PORT}`);
