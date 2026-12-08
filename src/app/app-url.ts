/**
 * Absolute URL of a path inside the app (build assets, client-side routes), resolved against the
 * page's `<base href>`, so the editor also works under a sub-path (e.g. `ng build --base-href /omega/`).
 *
 *   appUrl('assets/wasm/dotnet.js')  // https://host/omega/assets/wasm/dotnet.js
 */
export function appUrl(path: string): string {
  return new URL(path.replace(/^\/+/, ''), document.baseURI).href;
}
