import { Botao } from '../../componentes/Botao'
import { Mensagem, Pagina } from '../../componentes/Pagina'
import { Titulo } from '../../componentes/Titulo'

export function NaoEncontrada() {
  return (
    <Pagina largura="estreita">
      <Mensagem>
        <Titulo aba="Página não encontrada">Página não encontrada</Titulo>
        <p>Este endereço não existe no SUAPE.</p>
        <Botao variante="secundario" para="/">Ir para a página inicial</Botao>
      </Mensagem>
    </Pagina>
  )
}
