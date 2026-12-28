import type { Cadastro, Mudanca } from '../api/tipos'

/** O nome usual do SUAP pode ter sobrenome. */
export function saudacao(cadastro: Cadastro): string {
  const primeiroNome = cadastro.nome.trim().split(/\s+/)[0]
  return primeiroNome ? `Oi, ${primeiroNome}!` : 'Oi!'
}

/** "07:00:00" vira "07:00", que é o que o campo de hora entende. */
export function horaDoResumo(cadastro: Cadastro): string {
  return cadastro.hora_resumo.slice(0, 5)
}

/** O cadastro como vai ficar se a API aceitar a mudança. A pausa fica de fora: a faixa espera a resposta. */
export function comMudanca(cadastro: Cadastro, { hora_resumo, preferencias }: Mudanca): Cadastro {
  return {
    ...cadastro,
    hora_resumo: hora_resumo ?? cadastro.hora_resumo,
    preferencias: preferencias
      ? cadastro.preferencias.map((p) => ({ ...p, ativo: preferencias[p.tipo] ?? p.ativo }))
      : cadastro.preferencias,
  }
}
