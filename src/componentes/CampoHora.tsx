import { useState } from 'react'
import estilos from './Campo.module.css'

/**
 * Confirma a hora quando o aluno sai do campo ou aperta Enter, e não a cada
 * tecla. Se ele deixar o campo vazio, a hora anterior volta.
 */
export function CampoHora({ hora, aoConfirmar }: { hora: string; aoConfirmar: (hora: string) => void }) {
  const [rascunho, setRascunho] = useState<string | null>(null)

  function confirmar() {
    if (rascunho && rascunho !== hora) aoConfirmar(rascunho)
    setRascunho(null)
  }

  return (
    <label className={estilos.hora}>
      Todo dia às{' '}
      <input
        type="time"
        className={estilos.campo}
        value={rascunho ?? hora}
        onChange={(evento) => setRascunho(evento.target.value)}
        onBlur={confirmar}
        onKeyDown={(evento) => evento.key === 'Enter' && confirmar()}
      />
    </label>
  )
}
