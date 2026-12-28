import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router'
import { vi } from 'vitest'
import type { Cadastro } from '../api/tipos'
import { App } from '../App'
import { GRUPOS } from '../avisos/avisos'
import { ProvedorDeSessao } from '../sessao/Sessao'

export function criarCadastro(mudancas: Partial<Cadastro> = {}): Cadastro {
  return {
    nome: 'Marina Exemplo',
    email_aviso: 'marina.exemplo@escolar.ifrn.edu.br',
    email_pendente: null,
    status: 'ativo',
    hora_resumo: '07:00:00',
    termo_pendente: false,
    preferencias: GRUPOS.flatMap((g) => g.avisos.map((a) => ({ tipo: a.tipo, grupo: g.id, ativo: true }))),
    ...mudancas,
  }
}

type Resultado = { status: number; corpo?: unknown } | 'sem_resposta'
export interface Pedido {
  rota: string
  corpo: any
}

/** Troca o fetch por respostas prontas, por rota. Devolve a lista dos pedidos feitos. */
export function simularApi(rotas: Record<string, (corpo: any) => Resultado | Promise<Resultado>>): Pedido[] {
  const pedidos: Pedido[] = []
  vi.stubGlobal('fetch', async (endereco: string, opcoes: RequestInit) => {
    const rota = `${opcoes.method} ${endereco.replace('http://localhost:8000', '')}`
    const corpo = opcoes.body ? JSON.parse(opcoes.body as string) : undefined
    pedidos.push({ rota, corpo })
    if (opcoes.credentials !== 'include') throw new Error('Todo pedido precisa levar o cookie')
    const responder = rotas[rota]
    if (!responder) throw new Error(`Rota sem resposta no teste: ${rota}`)
    const resultado = await responder(corpo)
    if (resultado === 'sem_resposta') throw new TypeError('Failed to fetch')
    return new Response(resultado.corpo === undefined ? null : JSON.stringify(resultado.corpo), { status: resultado.status })
  })
  return pedidos
}

export function abrir(endereco: string) {
  window.history.replaceState(null, '', endereco)
  render(
    <BrowserRouter>
      <ProvedorDeSessao>
        <App />
      </ProvedorDeSessao>
    </BrowserRouter>,
  )
  return userEvent.setup()
}

/** Uma resposta que só chega quando o teste mandar. */
export function adiar<T>() {
  let resolver!: (valor: T) => void
  const promessa = new Promise<T>((r) => (resolver = r))
  return { promessa, resolver }
}
