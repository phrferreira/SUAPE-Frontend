import { useId } from 'react'
import estilos from './Interruptor.module.css'
import { Salvo } from './Retorno'

interface Props {
  nome: string
  apoio?: string
  ligado: boolean
  salvo?: boolean
  aoMudar: (ligado: boolean) => void
}

/** A linha inteira é o controle, então tocar no texto também funciona. */
export function Interruptor({ nome, apoio, ligado, salvo = false, aoMudar }: Props) {
  const id = useId()
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      aria-labelledby={`${id}-nome`}
      aria-describedby={apoio ? `${id}-apoio` : undefined}
      className={estilos.linha}
      onClick={() => aoMudar(!ligado)}
    >
      <span className={estilos.textos}>
        <span id={`${id}-nome`} className={apoio && estilos.nomeForte}>{nome}</span>
        {apoio && <span id={`${id}-apoio`} className={estilos.apoio}>{apoio}</span>}
      </span>
      <span className={estilos.direita}>
        {salvo && <Salvo />}
        <span aria-hidden="true" className={estilos.trilho}>
          <span className={estilos.bola} />
        </span>
      </span>
    </button>
  )
}
