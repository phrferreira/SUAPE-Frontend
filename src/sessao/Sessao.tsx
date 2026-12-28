import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { buscarCadastro, statusDoErro } from '../api/cliente'
import type { Cadastro } from '../api/tipos'

type Estado = { tipo: 'desconhecida' } | { tipo: 'ausente' } | { tipo: 'aberta'; cadastro: Cadastro }

interface Sessao {
  estado: Estado
  /** Guarda o cadastro que a API acabou de devolver. */
  guardar: (cadastro: Cadastro) => void
  /** Esquece os dados do aluno. As telas com sessão voltam para a Entrada. */
  encerrar: () => void
  /**
   * Faz um pedido por vez. Cada resposta traz o cadastro inteiro, então uma
   * resposta atrasada poderia desfazer na tela uma mudança mais nova.
   */
  emFila: <T>(pedido: () => Promise<T>) => Promise<T>
}

const Contexto = createContext<Sessao | null>(null)

export function ProvedorDeSessao({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>({ tipo: 'desconhecida' })
  const fila = useRef<Promise<unknown>>(Promise.resolve())

  const guardar = useCallback((cadastro: Cadastro) => setEstado({ tipo: 'aberta', cadastro }), [])
  const encerrar = useCallback(() => setEstado({ tipo: 'ausente' }), [])
  const emFila = useCallback(<T,>(pedido: () => Promise<T>) => {
    const resultado = fila.current.then(pedido)
    fila.current = resultado.catch(() => undefined)
    return resultado
  }, [])

  // O navegador pode devolver a página congelada ao voltar de outro site. A sessão precisa ser conferida de novo.
  useEffect(() => {
    const aoReaparecer = (evento: PageTransitionEvent) => {
      if (evento.persisted) setEstado({ tipo: 'desconhecida' })
    }
    window.addEventListener('pageshow', aoReaparecer)
    return () => window.removeEventListener('pageshow', aoReaparecer)
  }, [])

  const sessao = useMemo(() => ({ estado, guardar, encerrar, emFila }), [estado, guardar, encerrar, emFila])
  return <Contexto value={sessao}>{children}</Contexto>
}

export function useSessao(): Sessao {
  const sessao = useContext(Contexto)
  if (!sessao) throw new Error('useSessao precisa do ProvedorDeSessao')
  return sessao
}

/** Só para telas dentro de ComSessao, onde o cadastro sempre existe. */
export function useCadastro(): Cadastro {
  const { estado } = useSessao()
  if (estado.tipo !== 'aberta') throw new Error('useCadastro precisa de uma tela dentro de ComSessao')
  return estado.cadastro
}

/** Busca o cadastro quando o aluno volta para a aba, porque o e-mail é confirmado em outra. */
export function useAtualizarAoVoltar() {
  const { guardar, encerrar, emFila } = useSessao()
  useEffect(() => {
    const aoMudar = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        guardar(await emFila(buscarCadastro))
      } catch (erro) {
        if (statusDoErro(erro) === 401) encerrar()
      }
    }
    document.addEventListener('visibilitychange', aoMudar)
    return () => document.removeEventListener('visibilitychange', aoMudar)
  }, [guardar, encerrar, emFila])
}
