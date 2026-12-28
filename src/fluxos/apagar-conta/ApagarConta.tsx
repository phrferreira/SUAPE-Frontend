import { useRef, useState } from 'react'
import { apagarConta, enderecoDoLogin, statusDoErro } from '../../api/cliente'
import { Botao, LinkAcao } from '../../componentes/Botao'
import { Mensagem, Pagina } from '../../componentes/Pagina'
import { Falha } from '../../componentes/Retorno'
import { Titulo } from '../../componentes/Titulo'
import { ComSessao } from '../../sessao/ComSessao'
import { useSessao } from '../../sessao/Sessao'
import estilos from './ApagarConta.module.css'

export function ApagarConta() {
  const [apagada, setApagada] = useState(false)
  // Fica fora do ComSessao: depois de apagar não há mais sessão, e a confirmação precisa continuar na tela.
  if (apagada) return <ContaApagada />
  return (
    <ComSessao>
      <Confirmacao aoApagar={() => setApagada(true)} />
    </ComSessao>
  )
}

type Problema = 'falha' | 'sem_resposta' | 'sessao_vencida' | 'sem_confirmacao'

const MENSAGENS: Record<Problema, string> = {
  falha: 'Não deu para apagar. Nada foi apagado. Tente de novo.',
  sem_resposta: 'O SUAPE não respondeu, então não sabemos se a conta foi apagada. Tente de novo.',
  sessao_vencida: 'Sua sessão venceu e nada foi apagado. Entre de novo para apagar a conta.',
  sem_confirmacao: 'Você não está mais com a conta aberta. Entre de novo para conferir se ela foi apagada.',
}

function Confirmacao({ aoApagar }: { aoApagar: () => void }) {
  const { encerrar, emFila } = useSessao()
  const [apagando, setApagando] = useState(false)
  const [problema, setProblema] = useState<Problema | null>(null)
  const ficouSemResposta = useRef(false)

  async function apagar() {
    setApagando(true)
    setProblema(null)
    try {
      await emFila(apagarConta)
      aoApagar()
      encerrar()
    } catch (erro) {
      setProblema(lerProblema(statusDoErro(erro)))
      setApagando(false)
    }
  }

  function lerProblema(status: number): Problema {
    // Sem resposta, a API pode ter apagado mesmo assim. Um 401 depois disso não prova que a conta continua lá.
    if (status === 401) return ficouSemResposta.current ? 'sem_confirmacao' : 'sessao_vencida'
    if (status !== 0) return 'falha'
    ficouSemResposta.current = true
    return 'sem_resposta'
  }

  const precisaEntrar = problema === 'sessao_vencida' || problema === 'sem_confirmacao'

  return (
    <Pagina largura="estreita">
      <Titulo aba="Apagar conta">Apagar sua conta?</Titulo>
      <ul className={estilos.consequencias}>
        <li>
          Os avisos param e todos os seus dados são apagados do SUAPE na hora. <strong>Não dá para desfazer.</strong>
        </li>
        <li>Os e-mails que você já recebeu continuam na sua caixa de entrada.</li>
        <li>A autorização que você deu no SUAP não é cancelada, mas o SUAPE apaga a cópia do seu acesso.</li>
      </ul>
      {problema && <Falha>{MENSAGENS[problema]}</Falha>}
      <div className={estilos.acoes}>
        {precisaEntrar ? (
          <Botao href={enderecoDoLogin()}>Entrar com o SUAP</Botao>
        ) : (
          <Botao variante="perigo" aoTocar={apagar} esperando={apagando}>
            {apagando ? 'Apagando…' : 'Apagar conta e dados'}
          </Botao>
        )}
        <LinkAcao para="/preferencias">Voltar sem apagar</LinkAcao>
      </div>
      <p className={estilos.alternativa}>Quer só um tempo sem e-mails? Volte e pause os avisos.</p>
    </Pagina>
  )
}

function ContaApagada() {
  return (
    <Pagina largura="estreita">
      <Mensagem>
        <Titulo aba="Conta apagada" focar>Conta apagada</Titulo>
        <p>Seus dados foram apagados do SUAPE e você não vai receber mais avisos.</p>
        <Botao variante="secundario" para="/">Ir para a página inicial</Botao>
      </Mensagem>
    </Pagina>
  )
}
