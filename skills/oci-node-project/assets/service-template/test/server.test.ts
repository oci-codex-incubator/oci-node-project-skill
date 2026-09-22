import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from '../src/server.js';

test('health endpoint is available', async () => {
  const app = createServer();
  const response = await app.inject({ method: 'GET', url: '/healthz' });
  assert.deepEqual(response.json(), { status: 'ok' });
  await app.close();
});
