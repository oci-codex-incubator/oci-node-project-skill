import Fastify from 'fastify';

export function createServer() {
  const app = Fastify({ logger: true });
  app.get('/healthz', async () => ({ status: 'ok' }));
  return app;
}

if (import.meta.main) await createServer().listen({ host: '0.0.0.0', port: Number(process.env.PORT ?? 3000) });
