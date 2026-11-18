# OCI Node.js Project Standard

A reusable Codex skill and starter templates for OCI TypeScript and Node.js repositories. Install the skill once, then ask Codex to create a new project or bring an existing one up to the same standard.

## Common prompts

Use these in the application repository after installing `oci-node-project`. Replace bracketed text with your project details. The [full prompt guide](https://github.com/oci-codex-incubator/.github/blob/main/docs/prompts.md) has expanded copyable versions.

| Task | Ask Codex |
| --- | --- |
| Plan an app | Apply `oci-node-project`. Plan an OCI TypeScript/Node.js app for [users] to [outcome] using [OCI services]. Create PROJECT_PLAN.md and stop before implementation. |
| Build the app | Apply `oci-node-project`. Build the approved PROJECT_PLAN.md, verify it, and explain the first useful local operation. |
| Update an existing app | Apply `oci-node-project` to this OCI app while preserving its public behavior. Verify and document necessary exceptions. |
| Update configuration | Apply `oci-node-project`. **Update my environment files based on code changes.** Preserve local values, mirror the regenerated example, and archive defunct values as inactive comments at the end. |
| Prepare containers | Apply `oci-node-project`. **Set me up for Container deployment to OCI.** Prepare and verify the OCI Container Instances/OCIR scripts, configuration, and run guide; do not build/push images or deploy yet. |
| Create a reference app | Use the [reference-app planning and build/test/commit prompts](https://github.com/oci-codex-incubator/.github/blob/main/docs/reference-app-prompts.md) in a separate empty application repository. |
| Contribute | Follow the separate **[contribution guide](https://github.com/oci-codex-incubator/.github/blob/main/CONTRIBUTING.md)** for a PR or new-project handoff. |

The standard supports four deliberate shapes:

- **CLI** — an operator or automation tool.
- **Service** — a typed JSON/HTTP API or webhook consumer.
- **Web** — a browser product with separately organized API and frontend packages.
- **Electron** — a security-conscious desktop application with distinct main, preload, and renderer boundaries.

The starters target Node 24 LTS and use TypeScript, ESM, npm lockfiles, environment-based OCI configuration, Node’s test runner, durable operating notes, and a small completion-contract checker. A repository declares its selected shape in `.oci-project.yml` and offers `check`, `test`, `build`, and `clean` commands.

## Install the skill in Codex

You need Git and the Codex desktop app. In Terminal, run:

```bash
git clone https://github.com/oci-codex-incubator/oci-node-project-skill.git
cd oci-node-project-skill
mkdir -p ~/.codex/skills
ln -s "$PWD/skills/oci-node-project" ~/.codex/skills/oci-node-project
```

This creates a symbolic link: Codex uses the skill from this cloned folder, so future `git pull --ff-only` updates take effect without reinstalling it. To confirm it is installed, run:

```bash
ls -l ~/.codex/skills/oci-node-project
```

If that path already exists, do not overwrite it. Check where it points with the same `ls -l` command, then either update the existing clone or remove the old installation only when you are sure it is no longer needed.

Start a **new Codex task** after installation. The skill automatically applies to OCI-backed Node.js work, or you can name it explicitly as `oci-node-project`.

## Create a project

Create an empty folder for the application, then open it in Codex:

```bash
mkdir my-oci-node-project
cd my-oci-node-project
git init
```

Ask Codex for the project you want. State the purpose, users, OCI services, authentication model, and whether it should run locally only or deploy to OCI Container Instances with optional use of an existing Load Balancer. For example:

> Create an OCI Node.js project for a team that inventories Object Storage buckets. Use the CLI format, local config-file authentication for development, instance principals in OCI, and local-only deployment. Apply the `oci-node-project` skill and explain the IAM permissions it needs.

Codex chooses the appropriate CLI, service, web, or Electron structure and creates clear operational documentation. New projects include `check`, `test`, `build`, and safe `clean` commands, a `run/` guide, a `.oci-project.yml` project record, and a structural checker. Container files are created only when you explicitly choose the OCI Container Instances deployment option.

Direct OCI HTTPS applications are in scope too. For example, an Object Storage PAR browser uses OCI even though it does not use the OCI SDK.

## Update an existing project

The skill standardizes an existing OCI Node.js application without changing its public behavior unless you ask for a breaking change. Start by asking Codex to inspect the project and explain its plan. For example:

> Ensure my PAR browser follows best practices around OCI Node apps. Apply the `oci-node-project` skill, preserve its user-facing behavior, treat direct Object Storage PAR HTTPS calls as OCI use, and document any temporary standard exceptions.

For a project that needs a container deployment, Codex will first ask for the pre-existing OCI network, Load Balancer, and image-registry details. It will not invent or silently create those shared resources.

## Verify a repository

From the project root, after copying the checker into `scripts/check-project.mjs`:

```bash
node path/to/check-project.mjs .
```

The checker validates required files, manifest values, package layout, and the format-specific entrypoint. It does not replace tests, security review, dependency review, or live OCI deployment validation.

For normal day-to-day verification, use:

```bash
npm run check
npm test
npm run build
node scripts/check-project.mjs .
```

## Repository contents

- `skills/oci-node-project/` — the Codex skill, decision guides, and starter assets.
- `scripts/check-project.mjs` — a dependency-free completion-contract checker.

Templates contain `__PROJECT_SLUG__` and `__PROJECT_NAME__` placeholders. Replace them when creating a project; do not use them as literal names.

## Maintaining this skill

Run `node scripts/verify-templates.mjs` to materialize every starter in a temporary directory, replace placeholders (including package paths), generate a lockfile, install from that lockfile, and run checks, tests, builds, cleanup where applicable, and the structural checker. Select one format with `--format NAME` (cli, service, web, electron). Requires Node 24 and npm and package-registry access; it needs no OCI credentials and changes no cloud resources. CI runs each format independently. Generated test projects are removed afterward.

Run `node --test tests/*.test.mjs` for checker regressions.

See the [organization contribution guide](https://github.com/oci-codex-incubator/.github/blob/main/CONTRIBUTING.md), [licensing guidance](https://github.com/oci-codex-incubator/.github/blob/main/docs/licensing.md), and [project catalog and roadmap](https://github.com/oci-codex-incubator/.github/blob/main/docs/projects.md). To generate an independent example later, use the [reference-application prompts](https://github.com/oci-codex-incubator/.github/blob/main/docs/reference-app-prompts.md).

## Migrating earlier generated projects

The shared operations contract now uses one `run/.env` with Required, Local, and Container sections. Container scripts are named `run/build-push-image.sh` and `run/deploy-container-instance.sh`; earlier Node projects used `build-container.sh`, `deploy-oci-container-lb.sh`, and a separate container example. Move their settings into the shared example and ignored local file, update callers and docs, then verify build/deploy behavior before removing old entrypoints. Do not silently rename an existing application's public commands.

The Electron starter uses `src/preload/preload.cts`, compiled to `dist/preload/preload.cjs`, for its sandboxed preload. When adopting this change, update tsconfig includes and the BrowserWindow preload path together. Review existing IPC authorization before changing it.

Node 24 is this repository's tested LTS baseline, not a claim about the newest Node release. See the [official Node release table](https://nodejs.org/en/about/previous-releases) when proposing a runtime update.

## Keep environment settings in sync

Ask Codex to apply `oci-node-project` after code or requirements change configuration:

> Update the environment based on code. Scan the application, config loaders, run scripts, and container definitions for actual required, optional, conditional, and defaulted inputs. Regenerate run/.env.example with concise explanations, then make the selected ignored local env mirror its active names, ordering, and explanations while preserving my values and intentional optional overrides. Move proven-unused local assignments to one final Defunct values section as inactive comments marked DEFUNCT; omit them from the example. Keep uncertain indirect consumers for review. Update and test read-only validation for local running, image build/push, and deployment before those operations; report names and results without displaying values.

This is a source-review workflow performed by Codex, not a claim that the structural checker can infer every environment requirement. See the [environment workflow](skills/oci-node-project/references/environment-configuration.md). Existing applications receive project-specific validators or reuse their existing configuration loader; normal run/build/deploy commands validate without rewriting env files.
