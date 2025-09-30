import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Garante que o servidor de desenvolvimento do Vite rode na porta 5173,
    // que é a porta que o Docker Compose mapeia para o frontend em produção.
    port: 5173,
    proxy: {
      // Redireciona todas as requisições que começam com '/api' para o backend.
      // O backend está exposto na porta 3001 do host.
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true, // Necessário para virtual hosts
        ws: true, // Habilita proxy para WebSockets (Socket.IO)
      },
    },
  },
});