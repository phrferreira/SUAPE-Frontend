import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ command, mode }) => {
  // Sem esta conferência, o site publicado chamaria um endereço errado sem avisar ninguém.
  if (command === 'build' && !loadEnv(mode, process.cwd()).VITE_API_URL) {
    throw new Error('Defina VITE_API_URL com o endereço da API antes de gerar o site. Veja o .env.example.')
  }

  return {
    plugins: [react()],
    // A API só aceita a origem de FRONT_URL, então a porta não pode mudar sozinha.
    server: { port: 5173, strictPort: true },
    test: {
      environment: 'jsdom',
      env: { VITE_API_URL: 'http://localhost:8000' },
      setupFiles: './src/testes/preparar.ts',
      restoreMocks: true,
    },
  }
})
