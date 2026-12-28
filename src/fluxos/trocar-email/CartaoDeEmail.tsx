import { useEffect, useRef, useState, type FormEvent } from 'react'
import { statusDoErro, trocarEmail } from '../../api/cliente'
import { Botao, LinkAcao } from '../../componentes/Botao'
import campo from '../../componentes/Campo.module.css'
import { Cartao } from '../../componentes/Cartao'
import { Falha } from '../../componentes/Retorno'
import { useCadastro, useSessao } from '../../sessao/Sessao'
import estilos from './CartaoDeEmail.module.css'

const ENDERECO_INVALIDO = 'Confira o e-mail. Falta algo no endereço.'

function mensagemDaFalha(status: number): string {
  if (status === 422) return ENDERECO_INVALIDO
  if (status === 429) return 'Espere alguns minutos para pedir outro link.'
  if (status === 503) return 'Não dá para trocar o e-mail agora. Tente mais tarde.'
  return 'Não conseguimos mandar o link. Tente de novo.'
}

/** O mesmo cartão em Primeiros passos e em Preferências. A troca é enviada na hora. */
export function CartaoDeEmail({ titulo, explicacao }: { titulo: string; explicacao: string }) {
  const { email_aviso: atual, email_pendente: pendente } = useCadastro()
  const [aberto, setAberto] = useState(false)
  const botaoAbrir = useRef<HTMLButtonElement>(null)
  const devolverFoco = useRef(false)

  useEffect(() => {
    if (!aberto && devolverFoco.current) botaoAbrir.current?.focus()
    devolverFoco.current = aberto
  }, [aberto])

  const textoAbrir = pendente ? 'Usar outro e-mail' : atual ? 'Trocar e-mail' : 'Cadastrar e-mail'

  return (
    <Cartao titulo={titulo} explicacao={explicacao}>
      {/* O role fica sempre na tela, para o leitor anunciar quando o conteúdo muda. */}
      <div role="status">
        {pendente ? (
          <div className={estilos.pendente}>
            <p>Falta confirmar o e-mail novo</p>
            <p>
              Mandamos um link para <strong>{pendente}</strong>. Ele vale por 24 horas.{' '}
              {atual
                ? `Até você clicar nele, os avisos continuam em ${atual}.`
                : 'Até você clicar nele, nenhum aviso chega.'}
            </p>
          </div>
        ) : (
          <p className={estilos.atual}>{atual ?? 'Nenhum e-mail cadastrado'}</p>
        )}
      </div>
      {aberto ? (
        <Formulario aoFechar={() => setAberto(false)} />
      ) : (
        <div>
          <LinkAcao ref={botaoAbrir} aoTocar={() => setAberto(true)}>{textoAbrir}</LinkAcao>
        </div>
      )}
    </Cartao>
  )
}

function Formulario({ aoFechar }: { aoFechar: () => void }) {
  const { guardar, encerrar, emFila } = useSessao()
  const [email, setEmail] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const entrada = useRef<HTMLInputElement>(null)

  useEffect(() => entrada.current?.focus(), [])

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    if (enviando) return
    if (!entrada.current?.checkValidity()) {
      setErro(ENDERECO_INVALIDO)
      entrada.current?.focus()
      return
    }

    setErro(null)
    setEnviando(true)
    try {
      guardar(await emFila(() => trocarEmail(email.trim())))
      aoFechar()
    } catch (falha) {
      const status = statusDoErro(falha)
      if (status === 401) return encerrar()
      setErro(mensagemDaFalha(status))
      setEnviando(false)
    }
  }

  return (
    <form noValidate onSubmit={enviar} className={estilos.formulario}>
      <label htmlFor="email-novo">E-mail novo</label>
      <input
        ref={entrada}
        id="email-novo"
        type="email"
        required
        autoComplete="email"
        className={campo.campo}
        value={email}
        onChange={(evento) => setEmail(evento.target.value)}
        aria-invalid={erro !== null}
        aria-describedby={erro ? 'email-novo-erro' : undefined}
      />
      {erro && <div id="email-novo-erro"><Falha>{erro}</Falha></div>}
      <div className={estilos.acoes}>
        <Botao esperando={enviando}>{enviando ? 'Mandando…' : 'Mandar link'}</Botao>
        <LinkAcao aoTocar={aoFechar}>Cancelar</LinkAcao>
      </div>
    </form>
  )
}
