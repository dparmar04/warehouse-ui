import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Load env variables with prefixes VITE_, REACT_APP_, or API_
  const env = loadEnv(mode, process.cwd(), ['VITE_', 'REACT_APP_', 'API_']);
  
  // Resolve API base URL in order of brief specification:
  // VITE_API_BASE_URL -> REACT_APP_API_BASE_URL -> API_BASE_URL -> default fallback
  const apiBaseUrl =
    process.env.VITE_API_BASE_URL ||
    env.VITE_API_BASE_URL ||
    process.env.REACT_APP_API_BASE_URL ||
    env.REACT_APP_API_BASE_URL ||
    process.env.API_BASE_URL ||
    env.API_BASE_URL ||
    'http://127.0.0.1:8000';

  const host = process.env.HOST || '127.0.0.1';
  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 5173;

  return {
    plugins: [react()],
    define: {
      'import.meta.env.VITE_RESOLVED_API_BASE_URL': JSON.stringify(apiBaseUrl),
    },
    server: {
      host,
      port,
      strictPort: false,
    },
    preview: {
      host,
      port,
    },
  };
});
