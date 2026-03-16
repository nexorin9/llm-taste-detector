import react from '@vitejs/plugin-react';
import dns from 'dns';

// Fix for DNS resolution issues in some environments
dns.setDefaultResultOrder('ipv4first');

export default {
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
  plugins: [react()],
};
