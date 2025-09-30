import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Garante que o servidor de desenvolvimento do Vite rode na porta 5173.
    port: 5173,
    proxy: {
      // Redireciona requisições da API e do Socket.IO para o backend.
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true, // Necessário para hosts virtuais
      },
      // Adiciona uma regra de proxy específica para o Socket.IO
      '/socket.io': {
        target: 'http://localhost:3001', // O alvo deve ser HTTP, o `ws: true` lida com o upgrade
        ws: true, // Habilita o proxy para WebSockets (essencial)
      },
    },
  },
});