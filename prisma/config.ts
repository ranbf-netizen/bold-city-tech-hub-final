import { defineConfig } from 'prisma/config';

export default defineConfig({
  earlyAccess: true,
  schema: 'prisma/schema.prisma',
  migrate: {
    async adapter() {
      const { PrismaNeon } = await import('@prisma/adapter-neon');
      const { neonConfig, Pool } = await import('@neondatabase/serverless');
      neonConfig.webSocketConstructor =
        typeof WebSocket !== 'undefined' ? WebSocket : require('ws');
      const pool = new Pool({
        connectionString: process.env.DIRECT_URL,
      });
      return new PrismaNeon(pool);
    },
  },
});