import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { expect, test } from 'vitest'
import { abrir, criarCadastro, simularApi } from './apoio'

const eu = (mudancas = {}) => ({ 'GET /me': () => ({ status: 200, corpo: criarCadastro(mudancas) }) })

test('Primeiros passos manda só os grupos tocados e termina em "Pronto", com foco', async () => {
  const cadastro = criarCadastro()
  cadastro.preferencias[0]!.ativo = false // Ensino ligado pela metade
  const pedidos = simularApi({
    'GET /me': () => ({ status: 200, corpo: cadastro }),
    'PATCH /me': () => ({ status: 200, corpo: cadastro }),
  })
  const usuario = abrir('/primeiros-passos')
  // Desligar e ligar de novo não pode apagar as escolhas feitas aviso por aviso.
  await usuario.click(await screen.findByRole('switch', { name: 'Ensino' }))
  await usuario.click(screen.getByRole('switch', { name: 'Ensino' }))
  await usuario.click(screen.getByRole('switch', { name: 'Lembretes' }))
  const hora = screen.getByLabelText(/Todo dia às/)
  fireEvent.change(hora, { target: { value: '18:15' } })
  fireEvent.blur(hora)
  await usuario.click(screen.getByRole('button', { name: 'Salvar e receber avisos' }))
  const pronto = await screen.findByRole('heading', { name: /Pronto/ })
  expect(document.activeElement).toBe(pronto)
  expect(pedidos.at(-1)?.corpo).toEqual({
    hora_resumo: '18:15',
    preferencias: { prazo_trabalho: false, avaliacao_chegando: false, frequencia_baixa: false, datas_calendario: false },
  })
})

test('Primeiros passos: a falha mantém as escolhas e não diz "Pronto"', async () => {
  simularApi({ ...eu(), 'PATCH /me': () => ({ status: 500 }) })
  const usuario = abrir('/primeiros-passos')
  await usuario.click(await screen.findByRole('switch', { name: 'Lembretes' }))
  await usuario.click(screen.getByRole('button', { name: 'Salvar e receber avisos' }))
  await screen.findByText('Não deu para salvar. Suas escolhas continuam aqui. Tente de novo.')
  expect(screen.getByRole('switch', { name: 'Lembretes' }).getAttribute('aria-checked')).toBe('false')
  expect(screen.queryByText('Pronto.')).toBeNull()
})

test('trocar e-mail: foco no campo, pedido e aviso de pendente', async () => {
  let pendente: string | null = null
  const pedidos = simularApi({
    'GET /me': () => ({ status: 200, corpo: criarCadastro({ email_pendente: pendente }) }),
    'POST /me/email': ({ email }) => ((pendente = email), { status: 202, corpo: criarCadastro({ email_pendente: email }) }),
  })
  const usuario = abrir('/preferencias')
  await usuario.click(await screen.findByRole('button', { name: 'Trocar e-mail' }))
  const campo = screen.getByLabelText('E-mail novo')
  expect(document.activeElement).toBe(campo)
  await usuario.click(screen.getByRole('button', { name: 'Cancelar' }))
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Trocar e-mail' }))

  await usuario.click(screen.getByRole('button', { name: 'Trocar e-mail' }))
  await usuario.type(screen.getByLabelText('E-mail novo'), 'nova@exemplo.org{Enter}')
  await screen.findByText('Falta confirmar o e-mail novo')
  expect(document.body.textContent).toContain('os avisos continuam em marina.exemplo@escolar.ifrn.edu.br')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Usar outro e-mail' }))
  expect(pedidos.filter((p) => p.rota === 'POST /me/email')).toHaveLength(1)

  // Confirmou em outra aba e voltou.
  pendente = null
  act(() => void document.dispatchEvent(new Event('visibilitychange')))
  await waitFor(() => expect(screen.queryByText('Falta confirmar o e-mail novo')).toBeNull())
})

test.each([
  [422, 'Confira o e-mail. Falta algo no endereço.'],
  [429, 'Espere alguns minutos para pedir outro link.'],
  [502, 'Não conseguimos mandar o link. Tente de novo.'],
  [503, 'Não dá para trocar o e-mail agora. Tente mais tarde.'],
])('trocar e-mail com erro %i explica e mantém o que foi digitado', async (status, texto) => {
  simularApi({ ...eu(), 'POST /me/email': () => ({ status }) })
  const usuario = abrir('/preferencias')
  await usuario.click(await screen.findByRole('button', { name: 'Trocar e-mail' }))
  const campo = screen.getByLabelText('E-mail novo') as HTMLInputElement
  await usuario.type(campo, 'nova@exemplo.org{Enter}')
  await screen.findByText(texto)
  expect(campo.value).toBe('nova@exemplo.org')
})

test('sem e-mail no SUAP, a tela não diz que os avisos chegam', async () => {
  simularApi(eu({ email_aviso: null }))
  abrir('/preferencias')
  await screen.findByText('Falta um e-mail para os avisos')
  screen.getByRole('button', { name: 'Cadastrar e-mail' })
  expect(document.body.textContent).not.toContain('null')
})

test('apagar: só confirma depois do 204, e depois disso não há mais sessão', async () => {
  let existe = true
  simularApi({
    'GET /me': () => (existe ? { status: 200, corpo: criarCadastro() } : { status: 401 }),
    'DELETE /me': () => ((existe = false), { status: 204 }),
  })
  const usuario = abrir('/apagar-conta')
  const botao = await screen.findByRole('button', { name: 'Apagar conta e dados' })
  expect(document.activeElement).not.toBe(botao)
  await usuario.click(botao)
  await screen.findByRole('heading', { name: 'Conta apagada' })
  await usuario.click(screen.getByRole('link', { name: 'Ir para a página inicial' }))
  await screen.findByRole('heading', { name: /esqueceu/ })
})

test.each([
  [500, 'Nada foi apagado'],
  [401, 'Sua sessão venceu e nada foi apagado'],
])('apagar com erro %i continua na tela', async (status, texto) => {
  simularApi({ ...eu(), 'DELETE /me': () => ({ status }) })
  const usuario = abrir('/apagar-conta')
  await usuario.click(await screen.findByRole('button', { name: 'Apagar conta e dados' }))
  expect((await screen.findByRole('alert')).textContent).toContain(texto)
  screen.getByRole('heading', { name: 'Apagar sua conta?' })
})

test('apagar sem resposta não garante que nada foi apagado', async () => {
  let vez = 0
  simularApi({ ...eu(), 'DELETE /me': () => (++vez === 1 ? 'sem_resposta' : { status: 401 }) })
  const usuario = abrir('/apagar-conta')
  await usuario.click(await screen.findByRole('button', { name: 'Apagar conta e dados' }))
  expect((await screen.findByRole('alert')).textContent).toContain('não sabemos se a conta foi apagada')
  await usuario.click(screen.getByRole('button', { name: 'Apagar conta e dados' }))
  await screen.findByText(/conferir se ela foi apagada/)
})
