import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import estilos from './Pagina.module.css'

interface Props {
  /** Nome da tela na aba do navegador. */
  aba: string
  /** Leva o foco ao título mesmo sem troca de endereço, como em "Pronto". */
  focar?: boolean
  className?: string
  children: ReactNode
}

/** O h1 da tela. Recebe o foco nas trocas de página, para o leitor de tela anunciar a tela nova. */
export function Titulo({ aba, focar = false, className = estilos.titulo, children }: Props) {
  const titulo = useRef<HTMLHeadingElement>(null)
  // O React Router chama de "default" a primeira tela aberta, onde o foco é do navegador.
  const trocouDePagina = useLocation().key !== 'default'
  const deveFocar = useRef(focar || trocouDePagina)

  useEffect(() => {
    document.title = `${aba} | SUAPE`
  }, [aba])

  useEffect(() => {
    if (deveFocar.current) titulo.current?.focus({ preventScroll: true })
  }, [])

  return (
    <h1 ref={titulo} tabIndex={-1} className={className}>
      {children}
    </h1>
  )
}
