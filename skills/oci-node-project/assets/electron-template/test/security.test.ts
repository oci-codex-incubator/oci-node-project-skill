import assert from 'node:assert/strict';
import test from 'node:test';
import { allowVersionRequest, rendererPreferences } from '../src/main/security.js';

const renderer = 'file:///application/src/renderer/index.html';
test('permits version requests only from the app main frame with no arguments', () => {
  assert.equal(allowVersionRequest(renderer, true, [], renderer), true);
  for (const url of [undefined, 'https://example.invalid', 'file:///tmp/untrusted.html', renderer + '?injected']) {
    assert.equal(allowVersionRequest(url, true, [], renderer), false);
  }
  assert.equal(allowVersionRequest(renderer, false, [], renderer), false);
  assert.equal(allowVersionRequest(renderer, true, ['unexpected'], renderer), false);
});
test('renderer is sandboxed and isolated from Node', () => {
  assert.equal(rendererPreferences.sandbox, true);
  assert.equal(rendererPreferences.contextIsolation, true);
  assert.equal(rendererPreferences.nodeIntegration, false);
});
