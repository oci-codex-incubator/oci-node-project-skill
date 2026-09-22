# Web application format

Use this format for an interactive browser product with a deliberate API boundary. Use npm workspaces: `packages/api` owns HTTP routes and OCI adapters, while `packages/web` owns browser code and its build. Share only stable contracts through a small `packages/contracts` package when both sides truly need them; do not let browser code import server adapters or OCI SDKs.

For a document-like, progressively enhanced interface, server-rendered HTML can be simpler than a client framework. For a stateful component UI, use React + Vite with TypeScript. Keep browser secrets out of the build: browser code receives only public configuration and calls an authenticated API. State-changing endpoints need authentication and CSRF defenses appropriate to the deployment model. The API owns authorization regardless of what the browser hides.

Build static frontend assets in CI and serve them through an explicit deployment boundary. For an OCI container deployment, make the serving model clear: either the API serves built assets or an existing CDN/load balancer path serves them; do not leave routing ownership implicit.
