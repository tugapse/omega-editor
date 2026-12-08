// `ng serve` forwards /api to the backend, so the editor always calls the
// same-origin /api, as it does in production behind nginx.
// OMEGA_API picks the backend (default: the omega-api docker stack on :8080).
//   OMEGA_API=http://localhost:9000 npm start   # an API on another port
export default {
  '/api': {
    target: process.env.OMEGA_API || 'http://localhost:8080',
    secure: false,
    changeOrigin: true,
  },
};
