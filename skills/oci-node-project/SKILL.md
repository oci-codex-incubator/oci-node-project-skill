---
name: oci-node-project
description: Create or standardize OCI TypeScript/Node.js projects (CLI, service, web, or Electron), and synchronize their environment configuration with application code and operational requirements.
metadata:
  short-description: Create standardized OCI Node.js projects
---

# OCI Node.js Project

Create a readable, reviewable OCI Node.js repository. Use this skill for an OCI-backed Node.js or TypeScript project, including a browser or Electron application. Direct calls to OCI HTTPS endpoints, including Object Storage PAR URLs, count as OCI use even when no OCI SDK is present. Do not use it for a standalone script or a project unrelated to OCI.

## Environment maintenance

For a request to sync or audit an existing application's environment configuration, read [the environment workflow](references/environment-configuration.md), inspect code and operational requirements, and regenerate the example from current code, mirror its supported names/order/explanations in the selected ignored local file while preserving values, and update operation-specific validators. Preserve active values; remove proven-defunct inputs from the example while retaining their values as inactive comments in one final Defunct values section of the local file. Keep uncertain inputs until indirect consumers are resolved. Do not print local values. Retain established format and deployment choices; a configuration-only request does not need a new project questionnaire.

## Start with the smallest decision set

Establish the project purpose, primary users, OCI services, authentication model, deployment target, and whether a browser or desktop UI is required. Retain choices already evident in the request or repository. When standardizing an existing repository, inspect its package metadata, entrypoints, scripts, documentation, ignore rules, and OCI/trust boundaries before proposing changes; do not rewrite a working application into a different format merely to match a starter.

Resolve the run/deployment choice before generating files. Ask: **“Should this project run locally only, or also deploy to OCI Container Instances with optional use of an existing OCI Load Balancer?”** Do not infer container deployment from the existence of a browser UI. For the container choice, establish the compartment, region, image registry/repository, subnet/network, port, health check, exposure, and workload authentication. Establish whether a Load Balancer is needed and whether the deploy script owns its backends; collect listener and backend-set details only for script-owned changes. A local-only project must not receive unused OCI deployment scripts or a speculative Dockerfile.

Choose one project format before generating code. Present the choices and a brief recommendation based on the user’s workflow:

- **CLI** for an operator-run command, scheduled job, or CI automation. Use the CLI template and a deliberate command boundary.
- **Service** for a JSON/HTTP API, webhook consumer, or backend for multiple clients. Use Fastify unless an existing framework or integration gives a concrete reason otherwise.
- **Web application** for a durable interactive browser product. Use a workspace with a TypeScript API and a separately built TypeScript frontend. Start with browser-native JavaScript only when it is genuinely enough; otherwise use React + Vite for stateful component UI.
- **Electron desktop application** for native file/system integration, offline capability, or an operator desktop workflow. Keep the main process, preload bridge, and renderer as distinct trust boundaries.

If none fits, propose a format only when there is a concrete reason it is better; record the exception in the manifest and architecture document. Do not add React, Electron, a database, or a microservice boundary merely because it is popular.

Read [the project contract](references/project-contract.md) for every project. Then read the relevant guide: [CLI](references/cli-format.md), [service](references/service-format.md), [web application](references/web-format.md), or [Electron](references/electron-format.md).

## Build the repository

Use the matching asset template as the starting shape. Replace every `__PROJECT_SLUG__` and `__PROJECT_NAME__` placeholder. Keep mandatory paths and dependency grouping from the contract; add domain modules beneath the chosen package instead of creating unstructured top-level implementation directories.

Every project has a root `run/` directory. Copy its checked-in `run/.env.example`, `run/README.md`, and `run/local.sh`; never commit the copied `run/.env`. Keep the root README terse: prerequisites, a three-to-five-command local quick start, and a link to `run/README.md` for every run, build, and deployment option. The environment example is a sourceable shell file with commented **Required**, **Local**, and **Container** sections; it contains names and safe examples only, never credentials or OCIDs.

Use the tested Node 24 LTS baseline and TypeScript for these starters. Update the runtime baseline and verification matrix together when adopting another supported LTS release. When standardizing an established JavaScript application, preserve its working interfaces and migrate incrementally; record a deliberate temporary JavaScript or Node-version exception rather than presenting it as compliant TypeScript. Use ESM for new Node packages (`"type": "module"`), pin the supported Node range in `engines`, and commit the npm lockfile. Use `npm ci` in CI. Provide `check`, `test`, `build`, and cross-platform `clean` scripts; `clean` removes only reproducible local build artifacts. Prefer Node’s stable `node:test` runner for ordinary unit tests; introduce a different runner only for a concrete capability it provides. Keep runtime dependencies separate from development tooling, and avoid global installs.

Model OCI client creation and OCI-specific operations behind an adapter/service boundary. Load configuration from environment variables or workload identity at runtime; do not place tenancy OCIDs, private keys, user OCIDs, fingerprints, endpoints, or secrets in source, tests, fixtures, documentation, or the manifest. Add least-privilege IAM requirements to `docs/requirements.md` in human-readable form.

Make every `run/*.sh` script idempotent. It uses strict shell mode, resolves the repository root rather than relying on the current directory, loads a named configuration file, validates all required variables and prerequisites before OCI changes, and prints actionable configuration errors. Create operations converge by looking up an existing named resource first; document deliberately immutable or replacement behavior. Do not silently create network, IAM, vault, or Load Balancer resources outside explicitly documented deployment configuration.

For a container choice, read [the container deployment guide](references/container-deployment.md). Use one ignored `run/.env` for local, build, and deploy commands, with `RUN_ENV_FILE` as an override; do not create a separate container env file. Mark each setting REQUIRED, OPTIONAL, or DEFAULT for its operation. Add a production-appropriate `Dockerfile`, `.dockerignore`, `run/build-push-image.sh`, and `run/deploy-container-instance.sh`. The deployment README enumerates inputs, prerequisites, build/push/run/deploy commands, health endpoint, ownership boundaries, and rollback. The deploy script validates OCI CLI authentication and all required resource IDs/names before changes, makes image/repository and Container Instance behavior explicit, and changes Load Balancer backends only when explicitly assigned ownership within the named existing Load Balancer.

Record the format, Node and TypeScript versions, OCI services, and documentation requirements in `.oci-project.yml`. Keep `AGENTS.md` concise and project-specific: architecture, safe commands, verification commands, and constraints—not a duplicate of the README.

Read [the environment workflow](references/environment-configuration.md) when creating configuration or changing code that adds, removes, or changes an input. Keep `run/.env.example`, the selected local file when available, and validation synchronized with actual consumers. Integrate read-only validation into local, image build/push, and deployment entrypoints for the operation they perform; a structural check does not establish valid configuration.

## Complete and verify

Before declaring the project complete:

1. Run `npm run check`, `npm test`, `npm run build`, and `npm run clean` when the project has reproducible build output.
2. Run `node scripts/check-project.mjs .` (or the organization-provided copy) from the project root.
3. Confirm the README has a terse local quick start and links to `run/README.md`; confirm that `run/README.md` explains every supported run/build/deployment option while `docs/` explains durable decisions and operational requirements.
4. Verify environment sync, operation-specific validation, and preservation of local values under the [environment workflow](references/environment-configuration.md); report any unavailable local configuration separately.
5. Check that no credentials, OCI configuration files, Electron artifacts, frontend build output, or generated files will be committed.

If standardizing an existing repository, preserve its working public interfaces unless the user explicitly requests a breaking change. Explain every contract exception in the manifest’s `exceptions` list and in `docs/architecture.md`.
