import type { ReactNode, Ref } from 'react'
import { Link } from 'react-router'
import estilos from './Botao.module.css'

type Destino =
  /** Outra tela do site. */
  | { para: string; href?: never; aoTocar?: never }
  /** Endereço fora do React, como o login na API. */
  | { href: string; para?: never; aoTocar?: never }
  /** Muda algo na própria tela. Sem `aoTocar`, envia o formulário. */
  | { aoTocar?: () => void; para?: never; href?: never }

type Base = Destino & {
  children: ReactNode
  rotulo?: string
  esperando?: boolean
  ref?: Ref<HTMLButtonElement>
}

type VarianteBotao = 'principal' | 'amarelo' | 'secundario' | 'tinta' | 'perigo'
type VarianteAcao = 'azul' | 'perigo' | 'tinta' | 'branca'

const CLASSE_ACAO: Record<VarianteAcao, string | undefined> = {
  azul: '',
  perigo: estilos.acaoPerigo,
  tinta: estilos.acaoTinta,
  branca: estilos.acaoBranca,
}

export function Botao({ variante = 'principal', ...resto }: Base & { variante?: VarianteBotao }) {
  return <Controle classe={`${estilos.botao} ${estilos[variante]}`} {...resto} />
}

export function LinkAcao({ variante = 'azul', ...resto }: Base & { variante?: VarianteAcao }) {
  return <Controle classe={`${estilos.acao} ${CLASSE_ACAO[variante]}`} {...resto} />
}

function Controle({ classe, children, rotulo, esperando = false, ref, para, href, aoTocar }: Base & { classe: string }) {
  if (para !== undefined) {
    return <Link to={para} className={classe} aria-label={rotulo}>{children}</Link>
  }
  if (href !== undefined) {
    return <a href={href} className={classe} aria-label={rotulo}>{children}</a>
  }
  return (
    <button
      ref={ref}
      type={aoTocar ? 'button' : 'submit'}
      className={classe}
      aria-label={rotulo}
      // aria-disabled, e não disabled, para o botão não perder o foco durante a espera.
      aria-disabled={esperando || undefined}
      onClick={esperando ? (evento) => evento.preventDefault() : aoTocar}
    >
      {children}
    </button>
  )
}
