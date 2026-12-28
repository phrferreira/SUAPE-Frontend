import type { Cadastro, Grupo } from '../api/tipos'

interface Aviso {
  tipo: string
  nome: string
}

interface GrupoDeAvisos {
  id: Grupo
  nome: string
  quando: string
  resumo: string
  avisos: Aviso[]
}

/** A API devolve só os códigos. Os nomes e a ordem na tela ficam aqui. */
export const GRUPOS: GrupoDeAvisos[] = [
  {
    id: 'ensino',
    nome: 'Ensino',
    quando: 'Chega quando muda.',
    resumo: 'Notas, faltas, trabalhos, materiais, fórum, mensagens e avaliações',
    avisos: [
      { tipo: 'nota', nome: 'Nota nova ou alterada' },
      { tipo: 'situacao', nome: 'Situação da disciplina' },
      { tipo: 'falta_disciplina', nome: 'Falta nova na disciplina' },
      { tipo: 'trabalho', nome: 'Trabalho novo' },
      { tipo: 'material', nome: 'Material novo' },
      { tipo: 'topico', nome: 'Fórum do diário' },
      { tipo: 'mensagem', nome: 'Mensagem no SUAP' },
      { tipo: 'avaliacao', nome: 'Avaliação marcada' },
    ],
  },
  {
    id: 'restaurante_assistencia',
    nome: 'Restaurante e assistência',
    quando: 'Chega quando muda.',
    resumo: 'Faltas, bloqueio, justificativas e auxílio alimentação',
    avisos: [
      { tipo: 'falta_restaurante', nome: 'Falta no restaurante' },
      { tipo: 'bloqueio_restaurante', nome: 'Bloqueio no restaurante' },
      { tipo: 'justificativa', nome: 'Justificativa analisada' },
      { tipo: 'auxilio_alimentacao', nome: 'Auxílio alimentação' },
    ],
  },
  {
    id: 'lembretes',
    nome: 'Lembretes',
    quando: 'Uma vez por dia, na hora que você escolher.',
    resumo: 'Prazos, avaliações chegando, frequência baixa e calendário',
    avisos: [
      { tipo: 'prazo_trabalho', nome: 'Prazo de trabalho' },
      { tipo: 'avaliacao_chegando', nome: 'Avaliação chegando' },
      { tipo: 'frequencia_baixa', nome: 'Frequência baixa' },
      { tipo: 'datas_calendario', nome: 'Datas do calendário' },
    ],
  },
]

export interface GrupoDoAluno extends Omit<GrupoDeAvisos, 'avisos'> {
  avisos: (Aviso & { ativo: boolean })[]
  algumLigado: boolean
}

/** Junta os nomes do site com o que a API disse. Tipos sem nome aqui são ignorados. */
export function gruposDoAluno(cadastro: Cadastro): GrupoDoAluno[] {
  const ligado = new Map(cadastro.preferencias.map((p) => [p.tipo, p.ativo]))
  return GRUPOS.map((grupo) => {
    const avisos = grupo.avisos.flatMap((aviso) => {
      const ativo = ligado.get(aviso.tipo)
      return ativo === undefined ? [] : [{ ...aviso, ativo }]
    })
    return { ...grupo, avisos, algumLigado: avisos.some((a) => a.ativo) }
  })
}

/** O PATCH não conhece grupos: vai cada código com o mesmo valor. */
export function todosDoGrupo(grupo: GrupoDoAluno, ativo: boolean): Record<string, boolean> {
  return Object.fromEntries(grupo.avisos.map((a) => [a.tipo, ativo]))
}
