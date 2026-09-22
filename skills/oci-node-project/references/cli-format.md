# CLI format

Use this format for an operator command, scheduled job, or CI automation. Keep argument parsing and process exit handling in `src/cli.ts`; put application behavior behind a service interface so unit tests do not shell out or call OCI.

Start with Node’s `parseArgs` for a small command surface. Add a CLI library only when nested commands, interactive prompts, generated help, or other concrete requirements make it worthwhile. Send normal results to stdout, actionable errors to stderr, and return meaningful nonzero exit codes. Do not print credentials, full signed URLs, or sensitive OCI response bodies by default.
