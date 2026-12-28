import { expect, test } from 'vitest'
import { lerTermo } from '../fluxos/termo/lerTermo'

test('separa o destaque e os itens', () => {
  const termo = lerTermo('Não é oficial. É de estudante.\n\nO que guardamos: seu nome e os dados que os avisos comparam: notas.\n\nPara quê: só para avisar.')
  expect(termo).toEqual({
    destaque: 'Não é oficial.',
    restoDoDestaque: 'É de estudante.',
    itens: [
      { titulo: 'O que guardamos', texto: 'Seu nome e os dados que os avisos comparam: notas.' },
      { titulo: 'Para quê', texto: 'Só para avisar.' },
    ],
  })
})

test('aceita um parágrafo por linha', () => {
  expect(lerTermo('Abertura.\r\nPara quê: avisar.').itens).toEqual([{ titulo: 'Para quê', texto: 'Avisar.' }])
})

test('mostra inteiro o parágrafo fora do formato', () => {
  const longo = 'Este parágrafo não tem título. Ele só usa dois pontos mais adiante: aqui.'
  expect(lerTermo(`Abertura.\n\n${longo}`).itens).toEqual([{ titulo: null, texto: longo }])
})
