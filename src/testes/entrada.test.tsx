import { screen, waitFor } from '@testing-library/react'
import { expect, test } from 'vitest'
import { abrir, criarCadastro, simularApi } from './apoio'

const comSessao = { 'GET /me': () => ({ status: 200, corpo: criarCadastro() }) }
const semSessao = { 'GET /me': () => ({ status: 401 }) }
const termo = {
  'GET /termo': () => ({ status: 200, corpo: { versao: '2027-01-15', texto: 'Não é oficial. É de estudante.\n\nPara quê: só para avisar.', contato: 'dados@exemplo.org' } }),
}

test('sem sessão fica na Entrada, e os dois botões levam ao Termo', async () => {
  simularApi(semSessao)
  abrir('/')
  const botoes = await screen.findAllByRole('link', { name: 'Começar com o SUAP' })
  expect(botoes.map((b) => b.getAttribute('href'))).toEqual(['/termo', '/termo'])
  expect(screen.getByRole('link', { name: 'Já tenho conta' }).getAttribute('href')).toBe('http://localhost:8000/auth/login')
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
})

test('com sessão cai em Preferências', async () => {
  simularApi(comSessao)
  abrir('/')
  await screen.findByRole('heading', { name: 'Oi, Marina!' })
  expect(window.location.pathname).toBe('/preferencias')
})

test('conta nova cai em Primeiros passos, sem levar o sinal no endereço', async () => {
  simularApi(comSessao)
  abrir('/?novo=1')
  await screen.findByRole('heading', { name: 'Oi, Marina! Confira e pronto.' })
  expect(window.location.pathname + window.location.search).toBe('/primeiros-passos')
})

test('?novo=1 sem sessão fica na Entrada', async () => {
  simularApi(semSessao)
  abrir('/?novo=1')
  await screen.findByRole('heading', { name: /esqueceu/ })
  expect(window.location.search).toBe('')
})

test.each([
  ['login_expirado', 'O login demorou demais'],
  ['login_cancelado', 'Você não autorizou o SUAPE'],
  ['login_recusado', 'O SUAP recusou o login'],
  ['suap_indisponivel', 'O SUAP não está respondendo'],
  ['<b>inventado</b>', 'Não deu para entrar'],
  ['constructor', 'Não deu para entrar'],
])('?erro=%s mostra o aviso mesmo com sessão e limpa o endereço', async (codigo, titulo) => {
  const pedidos = simularApi(comSessao)
  abrir(`/?erro=${encodeURIComponent(codigo)}`)
  expect((await screen.findByRole('alert')).textContent).toContain(titulo)
  expect(document.body.textContent).not.toContain(codigo)
  await waitFor(() => expect(pedidos).toHaveLength(1))
  await waitFor(() => expect(screen.getByRole('link', { name: 'Já tenho conta' }).getAttribute('href')).toBe('/preferencias'))
  expect(window.location.pathname + window.location.search).toBe('/')
  screen.getByRole('alert')
})

test('termo_pendente leva ao aceite, com a versão que veio da API', async () => {
  simularApi(termo)
  abrir('/?erro=termo_pendente')
  await screen.findByText('Falta aceitar o termo para entrar.')
  expect(screen.getByRole('link', { name: 'Aceitar e entrar com o SUAP' }).getAttribute('href')).toBe(
    'http://localhost:8000/auth/login?termo=2027-01-15',
  )
  screen.getByRole('heading', { name: 'Para quê' })
  screen.getByText('Só para avisar.')
  screen.getByRole('link', { name: 'dados@exemplo.org' })
})

test('se o termo não carrega, não há botão de aceite', async () => {
  let fora = true
  simularApi({ 'GET /termo': () => (fora ? 'sem_resposta' : termo['GET /termo']()) })
  const usuario = abrir('/termo')
  const tentar = await screen.findByRole('button', { name: 'Tentar de novo' })
  expect(screen.queryByText('Aceitar e entrar com o SUAP')).toBeNull()
  fora = false
  await usuario.click(tentar)
  await screen.findByRole('link', { name: 'Aceitar e entrar com o SUAP' })
})

test('endereço que não existe mostra a página própria', () => {
  simularApi({})
  abrir('/nada')
  screen.getByRole('heading', { name: 'Página não encontrada' })
})
