export type Grupo = 'ensino' | 'restaurante_assistencia' | 'lembretes'
export type Status = 'ativo' | 'pausado' | 'precisa_login'

export interface Preferencia {
  tipo: string
  grupo: string
  ativo: boolean
}

export interface Cadastro {
  nome: string
  email_aviso: string | null
  email_pendente: string | null
  status: Status
  /** Vem com segundos: "07:00:00". */
  hora_resumo: string
  termo_pendente: boolean
  preferencias: Preferencia[]
}

/** O corpo do PATCH /me: só o que mudou. */
export interface Mudanca {
  hora_resumo?: string
  pausado?: boolean
  preferencias?: Record<string, boolean>
}

export interface Termo {
  versao: string
  texto: string
  contato: string | null
}
