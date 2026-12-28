interface ItemDoTermo {
  titulo: string | null
  texto: string
}

export interface TermoEmPartes {
  /** Primeira frase do termo, em negrito no destaque. */
  destaque: string
  restoDoDestaque: string
  itens: ItemDoTermo[]
}

const TITULO_MAXIMO = 40

/**
 * A API devolve o termo corrido, com parágrafos no formato "Para quê: só para…".
 * Aqui ele vira destaque e itens. Nenhum trecho se perde: um parágrafo fora do
 * formato aparece inteiro, sem título.
 */
export function lerTermo(texto: string): TermoEmPartes {
  const porLinhaVazia = separar(texto, /\n\s*\n/)
  const [abertura = '', ...demais] = porLinhaVazia.length > 1 ? porLinhaVazia : separar(texto, /\n/)
  const fimDaFrase = abertura.search(/\.\s/)

  return {
    destaque: fimDaFrase === -1 ? abertura : abertura.slice(0, fimDaFrase + 1),
    restoDoDestaque: fimDaFrase === -1 ? '' : abertura.slice(fimDaFrase + 2),
    itens: demais.map(lerItem),
  }
}

function separar(texto: string, divisa: RegExp): string[] {
  return texto
    .replace(/\r\n/g, '\n')
    .split(divisa)
    .map((parte) => parte.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
}

function lerItem(paragrafo: string): ItemDoTermo {
  const divisa = paragrafo.indexOf(':')
  const titulo = paragrafo.slice(0, divisa)
  if (divisa < 1 || divisa > TITULO_MAXIMO || titulo.includes('.')) return { titulo: null, texto: paragrafo }

  const texto = paragrafo.slice(divisa + 1).trim()
  return { titulo, texto: texto.charAt(0).toUpperCase() + texto.slice(1) }
}
