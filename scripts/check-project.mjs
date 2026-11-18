#!/usr/bin/env node
/** Check the OCI Node.js Project Standard completion contract without dependencies. */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const commonPaths = [
  '.gitignore', '.oci-project.yml', 'AGENTS.md', 'README.md', 'package.json', 'run/.env.example',
  'run/README.md', 'run/local.sh', 'docs/architecture.md', 'docs/requirements.md', 'docs/decisions',
  'test', 'scripts/check-project.mjs',
];

function manifestValue(manifest, key) {
  return manifest.match(new RegExp(`^${key}:\\s*([^#\\n]+)`, 'm'))?.[1]?.trim().replace(/^['"]|['"]$/g, '');
}

function packageJson(root) {
  try { return JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')); } catch { return null; }
}

function check(root) {
  const errors = commonPaths.filter((path) => !existsSync(resolve(root, path))).map((path) => `missing required path: ${path}`);
  const manifestPath = resolve(root, '.oci-project.yml');
  if (!existsSync(manifestPath)) return errors;
  const manifest = readFileSync(manifestPath, 'utf8');
  if (manifestValue(manifest, 'standard_version') !== '1') errors.push('.oci-project.yml must set standard_version: 1');
  const format = manifestValue(manifest, 'format');
  if (!['cli', 'service', 'web', 'electron'].includes(format)) {
    errors.push('.oci-project.yml format must be cli, service, web, or electron');
    return errors;
  }
  if (!manifestValue(manifest, 'node')) errors.push('.oci-project.yml must declare node');
  if (!manifestValue(manifest, 'typescript')) errors.push('.oci-project.yml must declare typescript');
  if (!manifest.includes('oci_services:')) errors.push('.oci-project.yml must declare oci_services');
  const deployment = manifestValue(manifest, 'deployment');
  if (!['local', 'container', 'function', 'oci-devops'].includes(deployment)) errors.push('.oci-project.yml deployment must be local, container, function, or oci-devops');
  if (!manifest.includes('exceptions:')) errors.push('.oci-project.yml must declare exceptions');
  if (deployment === 'container') {
    if (existsSync(resolve(root, 'run/container.env.example'))) errors.push('container deployments must use only run/.env.example for configuration');
    for (const path of ['run/build-push-image.sh', 'run/deploy-container-instance.sh']) {
      if (existsSync(resolve(root, path))) {
        const script = readFileSync(resolve(root, path), 'utf8');
        if (!script.includes('RUN_ENV_FILE') || !script.includes('.env')) errors.push(`${path} must load run/.env and support RUN_ENV_FILE`);
      }
    }
    for (const path of ['Dockerfile', '.dockerignore', 'run/build-push-image.sh', 'run/deploy-container-instance.sh']) {
      if (!existsSync(resolve(root, path))) errors.push(`container deployments need ${path}`);
    }
  }
  const envPath = resolve(root, 'run/.env.example');
  if (existsSync(envPath)) {
    const env = readFileSync(envPath, 'utf8');
    for (const section of ['Required', 'Local', 'Container']) if (!env.includes(`# ${section}`)) errors.push(`run/.env.example must document a '${section}' section`);
  }
  const runnerPath = resolve(root, 'run/local.sh');
  if (existsSync(runnerPath)) {
    const runner = readFileSync(runnerPath, 'utf8');
    if (!runner.includes('set -eu')) errors.push("run/local.sh must enable strict shell mode with 'set -eu'");
    if (!runner.includes('RUN_ENV_FILE') || !runner.includes('PROJECT_RUN_COMMAND')) errors.push('run/local.sh must load a named environment file and validate PROJECT_RUN_COMMAND');
  }
  const pkg = packageJson(root);
  if (!pkg) errors.push('package.json must be valid JSON');
  else {
    if (pkg.type !== 'module') errors.push('package.json must set type: module');
    if (!pkg.engines?.node) errors.push('package.json must declare engines.node');
    for (const script of ['check', 'test', 'build', 'clean']) if (!pkg.scripts?.[script]) errors.push(`package.json must define a ${script} script`);
  }
  if (!existsSync(resolve(root, 'tsconfig.json'))) errors.push('missing required path: tsconfig.json');
  if (!existsSync(resolve(root, 'package-lock.json'))) errors.push('missing required path: package-lock.json');
  const formatPaths = { cli: ['src/cli.ts'], service: ['src/server.ts'], web: ['packages/api/src/server.ts', 'packages/web/src/main.tsx'], electron: ['src/main/main.ts', 'src/preload/preload.cts', 'src/renderer/index.html'] };
  for (const path of formatPaths[format]) if (!existsSync(resolve(root, path))) errors.push(`${format} projects need ${path}`);
  return errors;
}

const root = resolve(process.argv[2] ?? '.');
const errors = check(root);
if (errors.length) {
  console.error('OCI Node.js project standard check failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else console.log(`OCI Node.js project standard check passed: ${root}`);
