import estilos from './Entrada.module.css'

const AVISOS = [
  { titulo: 'Nota nova em Matemática', texto: 'Etapa 2: 85.', acao: 'Ver no SUAP' },
  { titulo: 'Trabalho novo em História', texto: 'Resumo do capítulo 4. Prazo: 20/03/2027', acao: 'Abrir trabalho' },
  { titulo: 'Falta no restaurante', texto: 'Almoço de 09/03/2027. Faltas restantes antes do bloqueio: 1.', acao: 'Ver no SUAP' },
]

/** Só ilustração: os avisos são inventados e as ações não são links. */
export function ExemploDeEmail() {
  return (
    <div className={estilos.exemplo}>
      <p className={estilos.exemploRotulo}>Exemplo de e-mail do SUAPE</p>
      <p className={estilos.exemploTitulo}><span>3 novidades</span> no SUAP</p>
      {AVISOS.map((aviso) => (
        <div key={aviso.titulo} className={estilos.exemploAviso}>
          <p>{aviso.titulo}</p>
          <p>{aviso.texto}</p>
          <span>{aviso.acao}</span>
        </div>
      ))}
    </div>
  )
}
