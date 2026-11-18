# Electron desktop format

Use Electron only when desktop capabilities materially improve the product: native file selection, operating-system integration, offline behavior, or a desktop operator workflow. Keep `src/main/`, `src/preload/`, and `src/renderer/` separate. The renderer is untrusted relative to the main process, even for local content.

Set `contextIsolation: true`, `sandbox: true`, and `nodeIntegration: false`. Expose a narrow, named API through `contextBridge`; never expose raw `ipcRenderer`, `send`, filesystem access, or a generic command dispatcher. The main process validates the sender and argument shape for every IPC request, owns privileged work, limits navigation and new windows, denies permission requests by default, and treats remote content as untrusted. Do not load remote content with Node integration.

Keep renderer code independently buildable and declare a restrictive content-security policy. Document code-signing, notarization, package targets, update mechanism, data storage, and remote-content policy in `docs/architecture.md` and `docs/requirements.md`. Build installers only on appropriate release targets and keep generated installers out of Git.

Use a `.cts` preload source so NodeNext emits `.cjs`: sandboxed Electron preloads require CommonJS. Keep the main process ESM. Unit policy tests and compilation do not replace launching the built desktop app on a supported operating system.

See [Electron’s ESM support matrix](https://www.electronjs.org/docs/latest/tutorial/esm) for preload restrictions.
