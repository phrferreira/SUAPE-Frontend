import type { Cadastro, Mudanca, Termo } from './tipos'

const API = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')
const LIMITE_MS = 20_000

/** Falha de um pedido. `status` 0 quer dizer que a API não respondeu. */
export class ErroApi extends Error {
  readonly status: number

  constructor(status: number) {
    super(status === 0 ? 'A API não respondeu' : `A API respondeu ${status}`)
    this.name = 'ErroApi'
    this.status = status
  }
}

export function statusDoErro(erro: unknown): number {
  return erro instanceof ErroApi ? erro.status : 0
}

async function pedir(metodo: string, caminho: string, corpo?: unknown): Promise<unknown> {
  let resposta: Response
  try {
    resposta = await fetch(API + caminho, {
      method: metodo,
      credentials: 'include',
      signal: AbortSignal.timeout(LIMITE_MS),
      ...(corpo !== undefined && {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(corpo),
      }),
    })
  } catch {
    throw new ErroApi(0)
  }

  if (!resposta.ok) throw new ErroApi(resposta.status)
  if (resposta.status === 204) return undefined

  try {
    return await resposta.json()
  } catch {
    throw new ErroApi(0)
  }
}

export const buscarTermo = () => pedir('GET', '/termo') as Promise<Termo>
export const buscarCadastro = () => pedir('GET', '/me') as Promise<Cadastro>
export const mudarCadastro = (mudanca: Mudanca) => pedir('PATCH', '/me', mudanca) as Promise<Cadastro>
export const trocarEmail = (email: string) => pedir('POST', '/me/email', { email }) as Promise<Cadastro>
export const apagarConta = () => pedir('DELETE', '/me') as Promise<void>
export const sair = () => pedir('POST', '/auth/logout') as Promise<void>

/** O login é navegação, nunca fetch: use em um link comum. */
export function enderecoDoLogin(versaoDoTermo?: string): string {
  return versaoDoTermo ? `${API}/auth/login?termo=${encodeURIComponent(versaoDoTermo)}` : `${API}/auth/login`
}
