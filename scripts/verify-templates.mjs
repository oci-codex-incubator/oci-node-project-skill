#!/usr/bin/env node
/** Exercise real, disposable projects; never contacts OCI. */
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const assets = join(repo, 'skills/oci-node-project/assets');
const formats = ['cli', 'service', 'web', 'electron'];
const { values } = parseArgs({ options: { format: { type: 'string' } } });
if (values.format && !formats.includes(values.format)) throw new Error(`Unknown format: ${values.format}`);
if (Number(process.versions.node.split('.')[0]) !== 24) throw new Error('Use Node 24 to verify the supported template runtime.');

function run(cwd, command, args) {
  console.log(`> ${command} ${args.join(' ')}`);
  const result = spawnSync(command, args, {
    cwd, stdio: 'inherit', env: { ...process.env, ELECTRON_SKIP_BINARY_DOWNLOAD: '1' },
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} failed (${result.status})`);
}
function substitute(directory, format) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) substitute(path, format);
    else writeFileSync(path, readFileSync(path, 'utf8')
      .replaceAll('__PROJECT_SLUG__', 'sample-project')
      .replaceAll('__PROJECT_NAME__', 'Sample project').replaceAll('__FORMAT__', format));
  }
}

for (const format of values.format ? [values.format] : formats) {
  const temporary = mkdtempSync(join(tmpdir(), `oci-node-${format}-`));
  try {
    const project = join(temporary, 'project');
    cpSync(join(assets, 'shared-contract'), project, { recursive: true });
    cpSync(join(assets, `${format}-template`), project, { recursive: true });
    mkdirSync(join(project, 'scripts'));
    cpSync(join(repo, 'scripts/check-project.mjs'), join(project, 'scripts/check-project.mjs'));
    substitute(project, format);
    console.log(`\nVerifying ${format}`);
    run(project, 'npm', ['install', '--package-lock-only', '--ignore-scripts', '--no-audit', '--no-fund']);
    run(project, 'npm', ['ci', '--no-audit', '--no-fund']);
    run(project, 'npm', ['run', 'check']);
    run(project, 'npm', ['test']);
    run(project, 'npm', ['run', 'build']);
    if (format === 'cli') run(project, process.execPath, ['dist/cli.js', '--help']);
    if (format === 'electron' && !existsSync(join(project, 'dist/preload/preload.cjs'))) throw new Error('Missing CommonJS preload');
    run(project, process.execPath, ['scripts/check-project.mjs', '.']);
    run(project, 'npm', ['run', 'clean']);
    for (const artifact of ['dist', 'packages/api/dist', 'packages/web/dist']) {
      if (existsSync(join(project, artifact))) throw new Error(`clean left ${artifact}`);
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}
console.log('Template verification passed. Electron verification compiles and tests policy; it does not launch a desktop window.');
