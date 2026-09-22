import assert from 'node:assert/strict';
import test from 'node:test';
import { run } from '../src/cli.js';

test('prints a useful ready message', () => assert.match(run([]), /ready/));
