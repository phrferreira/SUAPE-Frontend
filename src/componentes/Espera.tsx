import { Botao } from './Botao'
import { Mensagem, Pagina } from './Pagina'
import estilos from './Pagina.module.css'
import { Titulo } from './Titulo'

export function Carregando() {
  return (
    <Pagina largura="estreita">
      <p role="status" className={estilos.carregando}>Carregando…</p>
    </Pagina>
  )
}

export function FalhaAoCarregar({ aoTentar }: { aoTentar: () => void }) {
  return (
    <Pagina largura="estreita">
      <Mensagem>
        <Titulo aba="Não deu para carregar" focar>Não deu para carregar</Titulo>
        <p>O SUAPE não respondeu. Confira a sua internet e tente de novo.</p>
        <Botao aoTocar={aoTentar}>Tentar de novo</Botao>
      </Mensagem>
    </Pagina>
  )
}
