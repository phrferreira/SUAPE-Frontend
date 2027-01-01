import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const API = 'http://localhost:8000'

// O site chama a API pelo próprio endereço, para o cookie da sessão valer nos dois.
// Em produção, quem repassa é o vercel.json: mantenha as duas listas iguais.
const repasses = {
  '^/auth/': API,
  '^/me(/|\\?|$)': API,
  '^/api/termo': { target: API, rewrite: (caminho: string) => caminho.replace('/api', '') },
  '^/(confirmar-email|descadastro)(\\?|$)': API,
}

export default defineConfig({
  plugins: [react()],
  // A API devolve o aluno para FRONT_URL depois do login, então a porta não pode mudar sozinha.
  server: { port: 5173, strictPort: true, proxy: repasses },
  preview: { port: 5173, strictPort: true, proxy: repasses },
  test: {
    environment: 'jsdom',
    setupFiles: './src/testes/preparar.ts',
    restoreMocks: true,
  },
})
