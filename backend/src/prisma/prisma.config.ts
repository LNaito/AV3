import { defineConfig, env } from '@prisma/config';
import "dotenv/config";

export default defineConfig({
  schema: './schema.prisma',

  migrations: {
    path: "prisma/migrations",
  },

  datasource: {
    url: env("DATABASE_URL"),
  },

  client: {
    adapter: 'mysql', 
  },
});


