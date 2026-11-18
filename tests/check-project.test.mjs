import assert from 'node:assert/strict';
import test from 'node:test';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { spawnSync } from 'node:child_process';

const repo = resolve(import.meta.dirname, '..');
function project(t, format = 'cli') {
  const root = mkdtempSync(join(tmpdir(), 'oci-checker-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const assets = join(repo, 'skills/oci-node-project/assets');
  cpSync(join(assets, 'shared-contract'), root, { recursive: true });
  cpSync(join(assets, `${format}-template`), root, { recursive: true });
  mkdirSync(join(root, 'scripts'));
  cpSync(join(repo, 'scripts/check-project.mjs'), join(root, 'scripts/check-project.mjs'));
  writeFileSync(join(root, 'package-lock.json'), '{}');
  const manifest = join(root, '.oci-project.yml');
  writeFileSync(manifest, readFileSync(manifest, 'utf8').replace('__FORMAT__', format));
  return root;
}
function check(root) {
  return spawnSync(process.execPath, [join(repo, 'scripts/check-project.mjs'), root], { encoding: 'utf8' });
}
for (const format of ['cli', 'service', 'web', 'electron']) {
  test(`${format} structure satisfies the checker`, t => {
    const result = check(project(t, format));
    assert.equal(result.status, 0, result.stderr);
  });
}
test('missing lockfile is reported', t => {
  const root = project(t);
  unlinkSync(join(root, 'package-lock.json'));
  const result = check(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /missing required path: package-lock.json/);
});
test('invalid deployment is rejected', t => {
  const root = project(t);
  const manifest = join(root, '.oci-project.yml');
  writeFileSync(manifest, readFileSync(manifest, 'utf8').replace('deployment: local', 'deployment: invalid'));
  assert.match(check(root).stderr, /deployment must be/);
});
test('container needs scripts and rejects a second env file', t => {
  const root = project(t);
  const manifest = join(root, '.oci-project.yml');
  writeFileSync(manifest, readFileSync(manifest, 'utf8').replace('deployment: local', 'deployment: container'));
  let result = check(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /container deployments need run\/build-push-image.sh/);
  assert.match(result.stderr, /container deployments need run\/deploy-container-instance.sh/);
  writeFileSync(join(root, 'run/container.env.example'), '');
  assert.match(check(root).stderr, /must use only run\/\.env.example/);
});
test('container with shared configuration satisfies the checker', t => {
  const root = project(t);
  const manifest = join(root, '.oci-project.yml');
  writeFileSync(manifest, readFileSync(manifest, 'utf8').replace('deployment: local', 'deployment: container'));
  for (const name of ['Dockerfile', '.dockerignore']) writeFileSync(join(root, name), '');
  for (const name of ['build-push-image.sh', 'deploy-container-instance.sh']) {
    writeFileSync(join(root, 'run', name), '#!/bin/sh\n. "${RUN_ENV_FILE:-run/.env}"\n');
  }
  const result = check(root);
  assert.equal(result.status, 0, result.stderr);
});
test('malformed package metadata produces an actionable failure', t => {
  const root = project(t);
  writeFileSync(join(root, 'package.json'), '{');
  assert.match(check(root).stderr, /package.json must be valid JSON/);
});
