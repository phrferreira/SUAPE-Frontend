import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { buscarTermo, enderecoDoLogin } from '../../api/cliente'
import type { Termo } from '../../api/tipos'
import { Botao, LinkAcao } from '../../componentes/Botao'
import { Carregando, FalhaAoCarregar } from '../../componentes/Espera'
import { Pagina } from '../../componentes/Pagina'
import { Titulo } from '../../componentes/Titulo'
import { useSessao } from '../../sessao/Sessao'
import { lerTermo } from './lerTermo'
import estilos from './TelaDoTermo.module.css'

export function TelaDoTermo() {
  const { termo, falhou, tentarDeNovo } = useTermo()
  const { estado } = useSessao()
  const navegar = useNavigate()
  const faltaAceitar = (useLocation().state as { faltaAceitar?: boolean } | null)?.faltaAceitar === true

  // Sem o texto na tela não há o que aceitar, então o botão só existe depois que ele carrega.
  if (falhou) return <FalhaAoCarregar aoTentar={tentarDeNovo} />
  if (!termo) return <Carregando />

  const { destaque, restoDoDestaque, itens } = lerTermo(termo.texto)
  const jaAceitou = !faltaAceitar && estado.tipo === 'aberta' && !estado.cadastro.termo_pendente

  return (
    <Pagina largura="media">
      <div className={estilos.abertura}>
        <Titulo aba="Termo de uso e privacidade">
          {jaAceitou ? 'Termo de uso e privacidade' : 'Antes de entrar, leia o termo'}
        </Titulo>
        {faltaAceitar && <p role="status" className={estilos.motivo}>Falta aceitar o termo para entrar.</p>}
        <p className={estilos.destaque}>
          <strong>{destaque}</strong> {restoDoDestaque}
        </p>
      </div>
      <div className={estilos.itens}>
        {itens.map((item) => (
          <section key={item.texto} className={estilos.item}>
            {item.titulo && <h2>{item.titulo}</h2>}
            <p>{item.texto}</p>
          </section>
        ))}
        {termo.contato && !termo.texto.includes(termo.contato) && (
          <section className={estilos.item}>
            <h2>Contato</h2>
            <p>Para pedidos sobre os seus dados: <a href={`mailto:${termo.contato}`}>{termo.contato}</a></p>
          </section>
        )}
      </div>
      {jaAceitou ? (
        <div>
          <LinkAcao aoTocar={() => navegar(-1)}>Voltar</LinkAcao>
        </div>
      ) : (
        <div className={estilos.aceite}>
          <p>Sem o seu aceite, nada é guardado.</p>
          <div>
            <Botao href={enderecoDoLogin(termo.versao)}>Aceitar e entrar com o SUAP</Botao>
            <LinkAcao para="/">Agora não</LinkAcao>
          </div>
        </div>
      )}
    </Pagina>
  )
}

function useTermo() {
  const [termo, setTermo] = useState<Termo | null>(null)
  const [falhou, setFalhou] = useState(false)
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let ignorar = false
    buscarTermo().then(
      (recebido) => !ignorar && setTermo(recebido),
      () => !ignorar && setFalhou(true),
    )
    return () => {
      ignorar = true
    }
  }, [tentativa])

  function tentarDeNovo() {
    setFalhou(false)
    setTentativa((n) => n + 1)
  }

  return { termo, falhou, tentarDeNovo }
}
