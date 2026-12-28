import type { ReactNode } from 'react'
import { LinkAcao } from './Botao'
import estilos from './Retorno.module.css'

/** Só para os olhos. O leitor de tela ouve o texto com role="status" da própria tela. */
export function Salvo() {
  return <span aria-hidden="true" className={estilos.salvo}>Salvo</span>
}

export function Falha({ children, aoTentar }: { children: ReactNode; aoTentar?: () => void }) {
  return (
    <div role="alert" className={estilos.falha}>
      <p className={estilos.mensagem}>{children}</p>
      {aoTentar && <LinkAcao aoTocar={aoTentar}>Tentar de novo</LinkAcao>}
    </div>
  )
}
