# Project contract

Every project adopting this standard has a predictable reading order: purpose and operations first, implementation packages second, tests beside them, and durable decisions in `docs/`.

```text
.
├── .gitignore
├── .oci-project.yml
├── AGENTS.md
├── README.md
├── package.json
├── package-lock.json
├── tsconfig.json
├── run/
│   ├── .env.example
│   ├── README.md
│   └── local.sh
├── docs/
│   ├── architecture.md
│   ├── requirements.md
│   └── decisions/
├── src/ or packages/
├── test/
└── scripts/check-project.mjs
```

## Required conventions

- Use an active or maintenance LTS Node.js release. New projects use Node 24 or later unless an OCI SDK, Electron version, or target platform requires a documented exception.
- New code is TypeScript and ESM. Set `"type": "module"`, define `engines.node`, enable strict TypeScript checks, and use explicit `.js` relative import specifiers in Node ESM source. Existing JavaScript projects may migrate incrementally only when their manifest documents the exception.
- Use npm with a committed `package-lock.json`; CI uses `npm ci`. Runtime packages go in `dependencies`; TypeScript, lint, test support, and build tooling go in `devDependencies`.
- Define `check`, `test`, `build`, and cross-platform `clean` scripts. `clean` removes only generated local output (such as `dist/`); it must never remove source, configuration, credentials, or user data.
- Use package workspaces only when the project has independently built packages, such as a web API plus browser frontend. Do not introduce a monorepo for a single package.
- Keep OCI SDK construction, credentials resolution, and OCI operations behind adapters/services—not import-time globals, HTTP handlers, UI components, or IPC handlers.
- `.oci-project.yml` is required and uses this schema:

```yaml
standard_version: 1
format: cli # cli | service | web | electron
node: ">=24 <25"
typescript: "^5"
oci_services:
  - object-storage
deployment: local # local | container
exceptions: []
```

- `README.md` states the purpose, prerequisites, setup, check/test commands, and one useful first operation. It is intentionally terse and links to `run/README.md` for the operational guide.
- `run/` is the entry point for developer and operator commands. It contains a commented, sourceable `.env.example`, idempotent `local.sh`, and README covering all supported options. Scripts share one ignored `run/.env` and accept `RUN_ENV_FILE` as an override. The example uses Required, Local, and Container sections; mark variables REQUIRED, OPTIONAL, or DEFAULT for the operation using them.
- A project with `deployment: container` also has `Dockerfile`, `.dockerignore`, `run/build-push-image.sh`, and `run/deploy-container-instance.sh`. It deploys into named, pre-existing OCI networking resources. Load Balancer use and backend ownership are explicit and optional.
- `docs/architecture.md` identifies boundaries, OCI interactions, data sensitivity, and error/observability strategy. `docs/requirements.md` lists OCI resources, least-privilege IAM needs, environment-variable names, and deployment prerequisites—never secret values.
- `AGENTS.md` supplies only project-local working context: package map, safe development commands, verification commands, and constraints.
- Ignore local `.env` files, OCI config directories, private keys, coverage, caches, dependencies, and format-specific artifacts (`dist/`, frontend `build/`, Electron packages).

## Completion rule

A repository is structurally complete only when contract paths exist, its manifest matches its implementation format, its format entrypoint exists, its check/test/build commands pass, and `scripts/check-project.mjs` passes. This is a baseline—not evidence that IAM, live OCI integrations, or production deployment are correct. Starter assets intentionally omit `package-lock.json`; generate it after replacing placeholders with `npm install`.

## Deployment support

`local` and `container` are the maintained workflows. The checker also recognizes legacy `function` and `oci-devops` values for compatibility; these have no starter or verified deployment workflow here. Existing users must document their own implementation and verification. Do not select them for a new generated project without an explicit extension to this standard.

## Environment lifecycle

Follow [the environment workflow](environment-configuration.md) whenever code or requirements change configuration. Regenerate the example from current code and requirements, keeping it concise and limited to actual supported inputs. Mirror its active names, order, and explanations in the selected real file while retaining user values. Preserve local values; remove proven-defunct names from the example and retain their values as commented, clearly marked DEFUNCT entries in one final Defunct values section only in the selected ignored local file. Unknown indirect consumers remain unresolved rather than being retired by a search alone. Local run, image build/push, and deploy commands use read-only, operation-specific validation before their work; the structural checker cannot validate these semantics.
