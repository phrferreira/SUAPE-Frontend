interface AvisoDeErro {
  titulo: string
  texto: string
}

const ERROS = new Map<string, AvisoDeErro>([
  ['login_expirado', { titulo: 'O login demorou demais', texto: 'Por segurança, ele vale por 10 minutos. Comece de novo.' }],
  ['login_cancelado', { titulo: 'Você não autorizou o SUAPE', texto: 'Sem a autorização no SUAP, não dá para enviar avisos. Nada foi guardado.' }],
  ['login_recusado', { titulo: 'O SUAP recusou o login', texto: 'Tente entrar de novo.' }],
  ['suap_indisponivel', { titulo: 'O SUAP não está respondendo', texto: 'O problema não é com você. Tente de novo daqui a pouco.' }],
])

const ERRO_DESCONHECIDO: AvisoDeErro = { titulo: 'Não deu para entrar', texto: 'Tente de novo daqui a pouco.' }

/** O código vem do endereço, onde qualquer pessoa pode escrever. Ele nunca aparece na tela. */
export function avisoDoErro(codigo: string): AvisoDeErro {
  return ERROS.get(codigo) ?? ERRO_DESCONHECIDO
}
