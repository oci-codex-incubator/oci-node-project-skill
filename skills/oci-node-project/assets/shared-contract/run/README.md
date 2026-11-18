# Running __PROJECT_NAME__

This directory is the project’s operational interface. Scripts resolve the repository root and load a named local configuration file before starting.

## Local development

```bash
npm ci
cp run/.env.example run/.env
./run/local.sh
```

`run/.env` is sourceable shell configuration and is ignored by Git. It uses Required, Local, and Container sections with each setting marked REQUIRED, OPTIONAL, or DEFAULT for its operation. All generated run scripts load this same file; do not create a second container env file. Set `PROJECT_RUN_COMMAND` only when changing the launch behavior. Use another local file without changing tracked configuration with `RUN_ENV_FILE=/secure/path/project.env ./run/local.sh`.

## Checks, tests, build, and clean

```bash
npm run check
npm test
npm run build
npm run clean
node scripts/check-project.mjs .
```

`clean` removes reproducible build output only; it never removes source, local configuration, or user data.

## Container deployment

This starter is local-only. If OCI Container Instances with optional use of an existing OCI Load Balancer are required, add the container artifacts from the project standard and document the image, pre-existing network and Load Balancer inputs, health endpoint, rollout, and rollback here.

## When configuration changes

Ask Codex to apply the project skill's environment-sync workflow after code or requirements add, change, or remove inputs. Regenerate the example from actual inputs and mirror its active structure and explanations in the local file while preserving values. Move proven-defunct local assignments to one final Defunct values section as inactive comments marked DEFUNCT, and omit them from the example. Document the application's read-only configuration-check command here as its settings are implemented, and invoke it before the applicable local/build/deploy operation. Report unresolved indirect consumers rather than deleting them. These starter scripts validate their launch command; generated applications must expand validation for their actual inputs and conditions.
