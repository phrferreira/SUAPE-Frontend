import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { expect, test } from 'vitest'
import type { Cadastro } from '../api/tipos'
import { abrir, adiar, criarCadastro, simularApi } from './apoio'

/** Uma API que aplica as mudanças de verdade. */
function apiViva(inicial: Cadastro = criarCadastro()) {
  let cadastro = inicial
  return {
    'GET /me': () => ({ status: 200, corpo: cadastro }),
    'PATCH /me': (m: any) => {
      cadastro = {
        ...cadastro,
        hora_resumo: m.hora_resumo ? `${m.hora_resumo}:00` : cadastro.hora_resumo,
        status: m.pausado === undefined ? cadastro.status : m.pausado ? 'pausado' : 'ativo',
        preferencias: cadastro.preferencias.map((p) => ({ ...p, ativo: m.preferencias?.[p.tipo] ?? p.ativo })),
      }
      return { status: 200, corpo: cadastro }
    },
  }
}

const interruptor = (nome: string) => screen.getByRole('switch', { name: nome })
const ligado = (nome: string) => interruptor(nome).getAttribute('aria-checked') === 'true'
const so = (pedidos: { rota: string; corpo: any }[], rota: string) => pedidos.filter((p) => p.rota === rota)

test('salva um aviso na hora, mostra "Salvo" e anuncia', async () => {
  const pedidos = simularApi(apiViva())
  const usuario = abrir('/preferencias')
  await screen.findByText('Seus avisos estão ligados')
  expect(screen.getAllByRole('switch')).toHaveLength(16)
  await usuario.click(interruptor('Material novo'))
  await screen.findByText('Salvo')
  screen.getByText('Salvo: Material novo')
  expect(ligado('Material novo')).toBe(false)
  expect(so(pedidos, 'PATCH /me')).toEqual([{ rota: 'PATCH /me', corpo: { preferencias: { material: false } } }])
  await waitFor(() => expect(screen.queryByText('Salvo')).toBeNull(), { timeout: 4000 })
})

test('toques rápidos vão um por vez, e uma resposta não desfaz o toque mais novo', async () => {
  const viva = apiViva()
  const primeira = adiar<void>()
  let chamadas = 0
  const pedidos = simularApi({
    ...viva,
    'PATCH /me': async (m) => {
      if (++chamadas === 1) await primeira.promessa
      return viva['PATCH /me'](m)
    },
  })
  const usuario = abrir('/preferencias')
  await screen.findByText('Seus avisos estão ligados')
  await usuario.click(interruptor('Material novo'))
  await usuario.click(interruptor('Trabalho novo'))
  await usuario.click(interruptor('Material novo'))
  expect([ligado('Material novo'), ligado('Trabalho novo')]).toEqual([true, false])
  expect(so(pedidos, 'PATCH /me')).toHaveLength(1)
  primeira.resolver()
  await waitFor(() => expect(so(pedidos, 'PATCH /me')).toHaveLength(3))
  await waitFor(() => expect(screen.getAllByText('Salvo')).toHaveLength(2))
  expect([ligado('Material novo'), ligado('Trabalho novo')]).toEqual([true, false])
})

test('se a API falha, o valor volta e "Tentar de novo" repete a mudança', async () => {
  const viva = apiViva()
  let fora = true
  simularApi({ ...viva, 'PATCH /me': (m) => (fora ? 'sem_resposta' : viva['PATCH /me'](m)) })
  const usuario = abrir('/preferencias')
  await screen.findByText('Seus avisos estão ligados')
  await usuario.click(interruptor('Material novo'))
  await screen.findByText('Não deu para salvar. O aviso voltou a como estava.')
  expect(ligado('Material novo')).toBe(true)
  fora = false
  await usuario.click(screen.getByRole('button', { name: 'Tentar de novo' }))
  await screen.findByText('Salvo')
  expect(ligado('Material novo')).toBe(false)
  expect(screen.queryByRole('alert')).toBeNull()
})

test('desligar todos manda todos os tipos do grupo em um pedido', async () => {
  const pedidos = simularApi(apiViva())
  const usuario = abrir('/preferencias')
  await usuario.click(await screen.findByRole('button', { name: 'Desligar todos de Lembretes' }))
  await screen.findByRole('button', { name: 'Ligar todos de Lembretes' })
  expect(so(pedidos, 'PATCH /me')[0]?.corpo).toEqual({
    preferencias: { prazo_trabalho: false, avaliacao_chegando: false, frequencia_baixa: false, datas_calendario: false },
  })
})

test('a hora vai só ao sair do campo, e vazia não vai', async () => {
  const pedidos = simularApi(apiViva())
  abrir('/preferencias')
  const campo = (await screen.findByLabelText(/Todo dia às/)) as HTMLInputElement
  expect(campo.value).toBe('07:00')
  fireEvent.change(campo, { target: { value: '' } })
  fireEvent.blur(campo)
  expect(campo.value).toBe('07:00')
  fireEvent.change(campo, { target: { value: '06:30' } })
  expect(so(pedidos, 'PATCH /me')).toHaveLength(0)
  fireEvent.blur(campo)
  await screen.findByText('Salvo')
  expect(so(pedidos, 'PATCH /me')).toEqual([{ rota: 'PATCH /me', corpo: { hora_resumo: '06:30' } }])
  expect(campo.value).toBe('06:30')
})

test('pausar troca a faixa só depois da resposta, e a falha aparece nela', async () => {
  const viva = apiViva()
  let fora = true
  simularApi({ ...viva, 'PATCH /me': (m) => (fora ? { status: 500 } : viva['PATCH /me'](m)) })
  const usuario = abrir('/preferencias')
  const botao = await screen.findByRole('button', { name: 'Pausar avisos' })
  await usuario.click(botao)
  await screen.findByText('Não deu para pausar. Seus avisos continuam ligados. Tente de novo.')
  fora = false
  await usuario.click(botao)
  await screen.findByText('Seus avisos estão pausados')
  screen.getByRole('button', { name: 'Ligar avisos' })
})

test('409 recarrega o cadastro e mostra a faixa de acesso vencido', async () => {
  let status: Cadastro['status'] = 'ativo'
  simularApi({
    'GET /me': () => ({ status: 200, corpo: criarCadastro({ status }) }),
    'PATCH /me': () => {
      status = 'precisa_login'
      return { status: 409 }
    },
  })
  const usuario = abrir('/preferencias')
  await usuario.click(await screen.findByRole('button', { name: 'Pausar avisos' }))
  const entrar = await screen.findByRole('link', { name: 'Entrar com o SUAP' })
  expect(entrar.getAttribute('href')).toBe('http://localhost:8000/auth/login')
  expect(screen.queryByRole('alert')).toBeNull()
})

test('401 ao salvar leva para a Entrada', async () => {
  let vencida = false
  simularApi({
    'GET /me': () => (vencida ? { status: 401 } : { status: 200, corpo: criarCadastro() }),
    'PATCH /me': () => ((vencida = true), { status: 401 }),
  })
  const usuario = abrir('/preferencias')
  await screen.findByText('Seus avisos estão ligados')
  await usuario.click(interruptor('Material novo'))
  await screen.findByRole('heading', { name: /esqueceu/ })
  expect(window.location.pathname).toBe('/')
})

test('a faixa do termo só diz que os avisos continuam quando é verdade', async () => {
  simularApi(apiViva(criarCadastro({ status: 'pausado', termo_pendente: true })))
  abrir('/preferencias')
  await screen.findByText('O termo mudou.')
  expect(document.body.textContent).not.toContain('Seus avisos continuam.')
  screen.getByText('Seus avisos estão pausados')
})

test('tipo de aviso desconhecido não aparece nem quebra', async () => {
  const cadastro = criarCadastro()
  cadastro.preferencias.push({ tipo: 'tipo_futuro', grupo: 'ensino', ativo: true })
  simularApi(apiViva(cadastro))
  abrir('/preferencias')
  await screen.findByText('Seus avisos estão ligados')
  expect(screen.getAllByRole('switch')).toHaveLength(16)
  expect(document.body.textContent).not.toContain('tipo_futuro')
})

test('sair fecha a sessão, e voltar não mostra os dados', async () => {
  let aberta = true
  simularApi({
    'GET /me': () => (aberta ? { status: 200, corpo: criarCadastro() } : { status: 401 }),
    'POST /auth/logout': () => ((aberta = false), { status: 204 }),
  })
  const usuario = abrir('/preferencias')
  await usuario.click(await screen.findByRole('button', { name: 'Sair' }))
  await screen.findByRole('heading', { name: /esqueceu/ })
  act(() => {
    window.history.pushState(null, '', '/preferencias')
    window.dispatchEvent(new PopStateEvent('popstate'))
  })
  await waitFor(() => expect(window.location.pathname).toBe('/'))
  expect(document.body.textContent).not.toContain('Marina')
})

test('sem resposta ao abrir, oferece tentar de novo', async () => {
  let fora = true
  simularApi({ 'GET /me': () => (fora ? 'sem_resposta' : { status: 200, corpo: criarCadastro() }) })
  const usuario = abrir('/preferencias')
  const tentar = await screen.findByRole('button', { name: 'Tentar de novo' })
  fora = false
  await usuario.click(tentar)
  await screen.findByText('Seus avisos estão ligados')
})
