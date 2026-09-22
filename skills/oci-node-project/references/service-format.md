# Service format

Use this format for a JSON API, webhook consumer, or backend with no first-party browser UI. Keep HTTP parsing, validation, authentication, and response serialization at the route boundary; call application services for OCI operations. Provide `GET /healthz` that does not require a live OCI call unless the deployment contract explicitly calls for a readiness check.

Fastify is the default choice for a new service because its schema-oriented routes and TypeScript support keep the boundary explicit. Use another framework only when an existing ecosystem integration or delivery constraint warrants it, and record that decision in `docs/architecture.md`. Validate untrusted request data, enforce request-size and timeout limits appropriate to the endpoint, and do not use an OCI administrator credential for ordinary requests.
