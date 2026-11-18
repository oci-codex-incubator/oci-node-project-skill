import * as React from 'react';
import assert from 'node:assert/strict';
import test from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { App } from '../src/App.js';

test('renders the project title and ready state', () => {
  const html = renderToStaticMarkup(<App />);
  assert.match(html, /<h1>__PROJECT_NAME__<\/h1>/);
  assert.match(html, /Frontend ready/);
});
