/**
 * @file environment.ts
 * @description Configuration object defining the application's runtime environment settings.
 */
export const environment = {
  production: false,
  // Empty: the API is on the same origin as the editor, at <base href>api (/api, or /omega/api for
  // --base-href /omega/). In production nginx serves both; with `ng serve`, proxy.conf.mjs forwards /api.
  apiUrl: ''
};