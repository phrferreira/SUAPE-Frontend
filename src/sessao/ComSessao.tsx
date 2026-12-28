import { useEffect, useState, type ReactNode } from 'react'
import { Navigate } from 'react-router'
import { buscarCadastro, statusDoErro } from '../api/cliente'
import { Carregando, FalhaAoCarregar } from '../componentes/Espera'
import { useSessao } from './Sessao'

/** Protege uma tela: busca o cadastro e, sem sessão, leva para a Entrada. */
export function ComSessao({ children }: { children: ReactNode }) {
  const { estado, guardar, encerrar } = useSessao()
  const [falhou, setFalhou] = useState(false)
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    if (estado.tipo !== 'desconhecida') return
    let ignorar = false
    buscarCadastro().then(
      (cadastro) => !ignorar && guardar(cadastro),
      (erro) => {
        if (ignorar) return
        if (statusDoErro(erro) === 401) encerrar()
        else setFalhou(true)
      },
    )
    return () => {
      ignorar = true
    }
  }, [estado.tipo, tentativa, guardar, encerrar])

  if (estado.tipo === 'aberta') return children
  if (estado.tipo === 'ausente') return <Navigate to="/" replace />
  if (falhou) {
    return (
      <FalhaAoCarregar
        aoTentar={() => {
          setFalhou(false)
          setTentativa((n) => n + 1)
        }}
      />
    )
  }
  return <Carregando />
}
