import type { ReactNode } from 'react'
import estilos from './Cartao.module.css'

export function Cartao({ titulo, explicacao, children }: { titulo: string; explicacao: string; children: ReactNode }) {
  return (
    <section className={estilos.cartao}>
      <div className={estilos.topo}>
        <h2 className={estilos.titulo}>{titulo}</h2>
        <p className={estilos.explicacao}>{explicacao}</p>
      </div>
      {children}
    </section>
  )
}
