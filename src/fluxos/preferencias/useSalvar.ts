import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { buscarCadastro, mudarCadastro, statusDoErro } from '../../api/cliente'
import type { Mudanca } from '../../api/tipos'
import { comMudanca } from '../../avisos/cadastro'
import { useCadastro, useSessao } from '../../sessao/Sessao'

const TEMPO_DO_SALVO = 3000

export interface Alteracao {
  /** Onde o retorno aparece: o código do aviso, o grupo, "hora" ou "pausa". */
  chave: string
  /** Nome que o leitor de tela ouve em "Salvo: …". Sem ele, a própria tela já anuncia. */
  nome?: string
  mudanca: Mudanca
}

type Retorno = { tipo: 'salvo' } | { tipo: 'falha'; alteracao: Alteracao }
type Retornos = Record<string, Retorno>

function sem(retornos: Retornos, chave: string): Retornos {
  return Object.fromEntries(Object.entries(retornos).filter(([outra]) => outra !== chave))
}

/**
 * Salva cada mudança na hora. A tela mostra o cadastro da API com as mudanças a
 * caminho por cima; se uma falha, basta tirá-la da lista para o valor voltar.
 */
export function useSalvar() {
  const cadastro = useCadastro()
  const { guardar, encerrar, emFila } = useSessao()
  const [aCaminho, setACaminho] = useState<(Alteracao & { id: number })[]>([])
  const [retornos, setRetornos] = useState<Retornos>({})
  const [falado, setFalado] = useState('')
  const ultimoId = useRef(0)
  const ultimoDaChave = useRef(new Map<string, number>())
  const relogios = useRef(new Map<string, ReturnType<typeof setTimeout>>())

  useEffect(() => {
    const ativos = relogios.current
    return () => ativos.forEach((relogio) => clearTimeout(relogio))
  }, [])

  const salvar = useCallback(
    async (alteracao: Alteracao) => {
      const { chave, nome, mudanca } = alteracao
      const id = ++ultimoId.current
      ultimoDaChave.current.set(chave, id)
      clearTimeout(relogios.current.get(chave))

      setACaminho((lista) => [...lista, { ...alteracao, id }])
      // Uma mudança nova encerra as falhas antigas. Os outros "Salvo" terminam o tempo deles.
      setRetornos((atuais) =>
        Object.fromEntries(Object.entries(atuais).filter(([outra, r]) => r.tipo === 'salvo' && outra !== chave)),
      )

      // Se o aluno já tocou de novo no mesmo lugar, quem dá o retorno é o toque mais novo.
      const mostrar = (retorno: Retorno) => {
        if (ultimoDaChave.current.get(chave) !== id) return
        setRetornos((atuais) => ({ ...atuais, [chave]: retorno }))
        if (retorno.tipo === 'falha') return
        if (nome) setFalado(`Salvo: ${nome}`)
        relogios.current.set(
          chave,
          setTimeout(() => {
            setRetornos((atuais) => sem(atuais, chave))
            setFalado('')
          }, TEMPO_DO_SALVO),
        )
      }

      try {
        guardar(await emFila(() => mudarCadastro(mudanca)))
        mostrar({ tipo: 'salvo' })
      } catch (erro) {
        const status = statusDoErro(erro)
        if (status === 401) return encerrar()
        // 409: o acesso ao SUAP venceu. O cadastro novo traz a faixa que explica isso.
        const recarregado = status === 409 ? await emFila(buscarCadastro).catch(() => null) : null
        if (recarregado) guardar(recarregado)
        else mostrar({ tipo: 'falha', alteracao })
      } finally {
        setACaminho((lista) => lista.filter((item) => item.id !== id))
      }
    },
    [guardar, encerrar, emFila],
  )

  const exibido = useMemo(() => aCaminho.reduce((c, item) => comMudanca(c, item.mudanca), cadastro), [aCaminho, cadastro])

  return {
    /** O que a tela mostra, já com as mudanças a caminho. */
    exibido,
    falado,
    salvar,
    salvo: (chave: string) => retornos[chave]?.tipo === 'salvo',
    falhou: (chave: string) => retornos[chave]?.tipo === 'falha',
    esperando: (chave: string) => aCaminho.some((item) => item.chave === chave),
    tentarDeNovo: (chave: string) => {
      const retorno = retornos[chave]
      if (retorno?.tipo === 'falha') void salvar(retorno.alteracao)
    },
  }
}

export type Salvamento = ReturnType<typeof useSalvar>
