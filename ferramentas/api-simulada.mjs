// API de mentira para desenvolver o site sem o backend. Guarda tudo na memória.
//
//   npm run api-simulada
//
// Para ver uma situação específica, abra no navegador:
//   http://localhost:8000/simular?status=precisa_login&termo_pendente=true
//   http://localhost:8000/simular?falha=503        (as próximas mudanças falham)
//   http://localhost:8000/simular?erro_login=suap_indisponivel
//   http://localhost:8000/simular                  (volta ao normal)
import { createServer } from 'node:http'

const SITE = 'http://localhost:5173'
const VERSAO = '2026-12-27'
const TIPOS = {
  ensino: ['nota', 'situacao', 'falta_disciplina', 'trabalho', 'material', 'topico', 'mensagem', 'avaliacao'],
  restaurante_assistencia: ['falta_restaurante', 'bloqueio_restaurante', 'justificativa', 'auxilio_alimentacao'],
  lembretes: ['prazo_trabalho', 'avaliacao_chegando', 'frequencia_baixa', 'datas_calendario'],
}
const TERMO = `O SUAPE não é um sistema oficial do IFRN. É um projeto de estudante que consulta o SUAP com a sua autorização e manda um e-mail quando algo muda.

O que guardamos: seu nome, seu e-mail, seu identificador no SUAP, a autorização de acesso ao SUAP (cifrada) e uma cópia dos dados que os avisos comparam: notas, faltas, frequência, diários, trabalhos, materiais, tópicos, mensagens (assunto e remetente), avaliações, calendário, restaurante e auxílio alimentação. O SUAPE nunca vê a sua senha, não guarda CPF nem RG e não altera nada no SUAP.

Para quê: só para gerar os seus avisos. Os dados não são vendidos nem usados em propaganda.

Quem mais recebe: o Resend, serviço que entrega os e-mails, recebe o seu endereço e o conteúdo dos avisos e pode processá-los fora do Brasil. O serviço de hospedagem guarda o banco de dados.

Por quanto tempo: enquanto você tiver conta. Os avisos são apagados depois de 90 dias, e os de frequência baixa, depois de 400.

Seus direitos: você pode ver e corrigir o seu cadastro, desligar avisos, pausar tudo ou apagar a conta quando quiser, no site ou pelo link no fim de cada e-mail. Apagar a conta remove na hora todos os seus dados do SUAPE. E-mails já enviados continuam na sua caixa de entrada e, pelo prazo dele, no Resend.`

const contaNova = () => ({
  nome: 'Marina Exemplo',
  email_aviso: 'marina.exemplo@escolar.ifrn.edu.br',
  email_pendente: null,
  status: 'ativo',
  hora_resumo: '07:00:00',
  termo_pendente: false,
  preferencias: Object.entries(TIPOS).flatMap(([grupo, tipos]) => tipos.map((tipo) => ({ tipo, grupo, ativo: true }))),
})

let conta = null
let falha = 0
let erroLogin = null

function simular(parametros) {
  conta ??= contaNova()
  falha = Number(parametros.get('falha') ?? 0)
  erroLogin = parametros.get('erro_login')
  conta.status = parametros.get('status') ?? 'ativo'
  conta.termo_pendente = parametros.get('termo_pendente') === 'true'
  conta.email_pendente = parametros.get('email_pendente')
  conta.email_aviso = parametros.get('sem_email') === 'true' ? null : contaNova().email_aviso
}

function mudar({ hora_resumo, pausado, preferencias = {} }) {
  if (pausado !== undefined && conta.status === 'precisa_login') return 409
  if (hora_resumo !== undefined && !/^\d\d:\d\d(:\d\d)?$/.test(hora_resumo)) return 422
  if (hora_resumo) conta.hora_resumo = hora_resumo.length === 5 ? `${hora_resumo}:00` : hora_resumo
  if (pausado !== undefined) conta.status = pausado ? 'pausado' : 'ativo'
  for (const p of conta.preferencias) p.ativo = preferencias[p.tipo] ?? p.ativo
  return 200
}

async function corpo(pedido) {
  let texto = ''
  for await (const parte of pedido) texto += parte
  return texto ? JSON.parse(texto) : {}
}

createServer(async (pedido, resposta) => {
  const { pathname, searchParams } = new URL(pedido.url, 'http://localhost:8000')
  const comSessao = /(^|;\s*)suape_sessao=1/.test(pedido.headers.cookie ?? '') && conta !== null
  resposta.setHeader('Access-Control-Allow-Origin', SITE)
  resposta.setHeader('Access-Control-Allow-Credentials', 'true')
  resposta.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  resposta.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE')
  resposta.setHeader('Cache-Control', 'no-store')

  const responder = (status, dados) => {
    resposta.writeHead(status, dados === undefined ? {} : { 'Content-Type': 'application/json; charset=utf-8' })
    resposta.end(dados === undefined ? undefined : JSON.stringify(dados))
  }
  const levarPara = (caminho) => resposta.writeHead(302, { Location: SITE + caminho }).end()
  const abrirSessao = () => resposta.setHeader('Set-Cookie', 'suape_sessao=1; Path=/; HttpOnly; SameSite=Lax')
  const fecharSessao = () => resposta.setHeader('Set-Cookie', 'suape_sessao=; Path=/; Max-Age=0')

  const rota = `${pedido.method} ${pathname}`
  if (pedido.method === 'OPTIONS') return responder(204)
  if (rota === 'GET /termo') {
    return falha ? responder(falha, { detail: 'falha simulada' }) : responder(200, { versao: VERSAO, texto: TERMO, contato: null })
  }
  if (rota === 'GET /simular') {
    simular(searchParams)
    abrirSessao()
    return levarPara('/')
  }
  if (rota === 'GET /auth/login') {
    if (erroLogin) return levarPara(`/?erro=${erroLogin}`)
    const aceitou = searchParams.get('termo') === VERSAO
    if (!aceitou && (conta === null || conta.termo_pendente)) return levarPara('/?erro=termo_pendente')
    const nova = conta === null
    conta ??= contaNova()
    conta.termo_pendente = false
    if (conta.status === 'precisa_login') conta.status = 'ativo'
    abrirSessao()
    return levarPara(nova ? '/?novo=1' : '/')
  }
  if (rota === 'POST /auth/logout') {
    fecharSessao()
    return responder(204)
  }
  if (!comSessao) return responder(401, { detail: 'sem sessão' })
  if (rota === 'GET /me') return responder(200, conta)
  if (falha) return responder(falha, { detail: 'falha simulada' })
  if (rota === 'PATCH /me') {
    const status = mudar(await corpo(pedido))
    return responder(status, status === 200 ? conta : { detail: 'recusado' })
  }
  if (rota === 'POST /me/email') {
    conta.email_pendente = (await corpo(pedido)).email
    return responder(202, conta)
  }
  if (rota === 'DELETE /me') {
    conta = null
    fecharSessao()
    return responder(204)
  }
  responder(404, { detail: 'não existe' })
}).listen(8000, 'localhost', () => console.log('API simulada em http://localhost:8000'))
