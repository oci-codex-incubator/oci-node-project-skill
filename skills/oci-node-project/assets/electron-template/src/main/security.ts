export const rendererPreferences = Object.freeze({
  contextIsolation: true, sandbox: true, nodeIntegration: false,
});

export function allowVersionRequest(
  frameUrl: string | undefined, isMainFrame: boolean, args: unknown[], rendererUrl: string,
): boolean {
  return isMainFrame && frameUrl === rendererUrl && args.length === 0;
}
