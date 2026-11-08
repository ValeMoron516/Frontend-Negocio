import { defineConfig } from "astro/config";

// Solo se utiliza PostgreSQL LOCAL a través del backend local (puerto 8081).
// Nunca conectar el navegador directamente a Aiven ni incluir credenciales acá.
const localBackend = process.env.BACKEND_URL || 'http://127.0.0.1:8081';
const backend = new URL(localBackend);
if (!['localhost','127.0.0.1'].includes(backend.hostname)) {
  throw new Error('BACKEND_URL debe apuntar a localhost o 127.0.0.1 para esta versión de pruebas.');
}
export default defineConfig({
  vite: { server: { proxy: { '/api': {target: backend.origin, changeOrigin: true} } } },
});
