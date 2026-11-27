export const environment = {
  production: false,
  // Empty: the API is on the same origin as the editor, under /api.
  // In production nginx serves both; with `ng serve`, proxy.conf.mjs forwards /api.
  apiUrl: ''
};
