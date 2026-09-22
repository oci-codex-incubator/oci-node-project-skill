import { parseArgs } from 'node:util';

export function run(argv: string[]): string {
  const { values } = parseArgs({ args: argv, options: { help: { type: 'boolean', short: 'h' } } });
  if (values.help) return 'Usage: __PROJECT_SLUG__ [--help]';
  return '__PROJECT_NAME__ is ready.';
}

if (import.meta.main) console.log(run(process.argv.slice(2)));
