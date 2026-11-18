import assert from 'node:assert/strict';
import test from 'node:test';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

function fixture(t) {
  const temporary = mkdtempSync(join(tmpdir(), 'oci-runner-'));
  t.after(() => rmSync(temporary, { recursive: true, force: true }));
  const root = join(temporary, 'project with spaces');
  mkdirSync(join(root, 'run'), { recursive: true });
  const runner = join(root, 'run/local.sh');
  cpSync(new URL('../skills/oci-node-project/assets/shared-contract/run/local.sh', import.meta.url), runner);
  return { root, runner, temporary };
}
test('runner reports how to create missing local configuration', t => {
  const { runner, temporary } = fixture(t);
  const result = spawnSync('sh', [runner], { cwd: temporary, encoding: 'utf8', env: { PATH: process.env.PATH } });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /copy run\/\.env.example to run\/\.env/);
});
test('runner loads alternate configuration and resolves the project root', t => {
  const { root, runner, temporary } = fixture(t);
  const configuration = join(temporary, 'custom configuration.env');
  writeFileSync(configuration, `export RUNNER_FIXTURE='configured'\nexport PROJECT_RUN_COMMAND='printf "%s:%s" "$RUNNER_FIXTURE" "$PWD"'\n`);
  const result = spawnSync('sh', [runner], {
    cwd: temporary, encoding: 'utf8', env: { PATH: process.env.PATH, RUN_ENV_FILE: configuration },
  });
  assert.equal(result.status, 0, result.stderr);
  // macOS may resolve /var to /private/var in the shell's physical path.
  assert.equal(result.stdout.replace('/private/var/', '/var/'), `configured:${root}`.replace('/private/var/', '/var/'));
});
test('runner rejects configuration with no launch command', t => {
  const { root, runner, temporary } = fixture(t);
  writeFileSync(join(root, 'run/.env'), '# Configure a command first.\n');
  const result = spawnSync('sh', [runner], { cwd: temporary, encoding: 'utf8', env: { PATH: process.env.PATH } });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /PROJECT_RUN_COMMAND must be set/);
});
