import type { ReactNode } from 'react'
import { Link } from 'react-router'
import estilos from './Pagina.module.css'

interface Props {
  largura: 'larga' | 'media' | 'estreita'
  /** Fica à direita da marca, no cabeçalho. */
  acao?: ReactNode
  children: ReactNode
}

export function Pagina({ largura, acao, children }: Props) {
  return (
    <div className={estilos.pagina}>
      <header className={estilos.cabecalho}>
        <div className={estilos.barra}>
          <Marca />
          {acao}
        </div>
      </header>
      <main className={estilos.conteudo}>
        <div className={`${estilos.coluna} ${estilos[largura]}`}>{children}</div>
      </main>
      <Rodape />
    </div>
  )
}

/** Título, frase e uma saída: Pronto, Conta apagada, página não encontrada e falhas. */
export function Mensagem({ children }: { children: ReactNode }) {
  return <div className={estilos.mensagem}>{children}</div>
}

export function Marca() {
  return (
    <Link to="/" aria-label="SUAPE, página inicial" className={estilos.marca}>
      SUAP<span>E</span>
    </Link>
  )
}

export function Rodape() {
  return (
    <footer className={estilos.rodape}>
      <div>
        <p>O SUAPE não é um sistema oficial do IFRN. É um projeto de estudante.</p>
        <Link to="/termo">Termo de uso e privacidade</Link>
      </div>
    </footer>
  )
}
