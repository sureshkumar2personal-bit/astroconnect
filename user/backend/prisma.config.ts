// Prisma 7 reads the database URL from this file, not from schema.prisma.
// DATABASE_URL comes from backend/.env (never hard-code credentials here).
import { defineConfig, env } from "prisma/config";

// Node's built-in .env loader (Node 20.12+), so no dotenv package is needed.
try {
  process.loadEnvFile(".env");
} catch {
  // No .env file: DATABASE_URL must already be set in the environment.
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: env("DATABASE_URL") },
});
