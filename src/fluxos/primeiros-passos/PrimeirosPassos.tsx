import { useState } from 'react'
import { mudarCadastro, statusDoErro } from '../../api/cliente'
import type { Grupo } from '../../api/tipos'
import { gruposDoAluno, todosDoGrupo } from '../../avisos/avisos'
import { horaDoResumo, saudacao } from '../../avisos/cadastro'
import { Botao } from '../../componentes/Botao'
import { CampoHora } from '../../componentes/CampoHora'
import { Cartao } from '../../componentes/Cartao'
import { Interruptor } from '../../componentes/Interruptor'
import { Mensagem, Pagina } from '../../componentes/Pagina'
import { Falha } from '../../componentes/Retorno'
import { Titulo } from '../../componentes/Titulo'
import { useAtualizarAoVoltar, useCadastro, useSessao } from '../../sessao/Sessao'
import { CartaoDeEmail } from '../trocar-email/CartaoDeEmail'
import estilos from './PrimeirosPassos.module.css'

export function PrimeirosPassos() {
  const [pronto, setPronto] = useState(false)
  return pronto ? <Pronto /> : <Configuracao aoSalvar={() => setPronto(true)} />
}

function Configuracao({ aoSalvar }: { aoSalvar: () => void }) {
  useAtualizarAoVoltar()
  const cadastro = useCadastro()
  const { guardar, encerrar, emFila } = useSessao()
  // Só o que o aluno mudou. Um grupo ligado pela metade fica como está se ele não tocar nele.
  const [tocados, setTocados] = useState<Partial<Record<Grupo, boolean>>>({})
  const [horaEscolhida, setHoraEscolhida] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [falhou, setFalhou] = useState(false)

  const grupos = gruposDoAluno(cadastro)
  const hora = horaEscolhida ?? horaDoResumo(cadastro)

  async function salvar() {
    setSalvando(true)
    setFalhou(false)
    const mudancas = grupos.flatMap((grupo) => {
      const ativo = tocados[grupo.id]
      // Voltou ao que era: não há o que mandar.
      return ativo === undefined || ativo === grupo.algumLigado ? [] : [todosDoGrupo(grupo, ativo)]
    })
    try {
      const novo = await emFila(() =>
        mudarCadastro({
          hora_resumo: hora,
          ...(mudancas.length > 0 && { preferencias: Object.assign({}, ...mudancas) as Record<string, boolean> }),
        }),
      )
      guardar(novo)
      aoSalvar()
    } catch (erro) {
      if (statusDoErro(erro) === 401) return encerrar()
      setFalhou(true)
      setSalvando(false)
    }
  }

  return (
    <Pagina largura="estreita">
      <div className={estilos.abertura}>
        <Titulo aba="Primeiros passos">{saudacao(cadastro)} Confira e pronto.</Titulo>
        <p>Você pode mudar tudo isso depois.</p>
      </div>
      <div className={estilos.cartoes}>
        <CartaoDeEmail titulo="Para onde vão os avisos" explicacao={origemDoEmail(cadastro.email_aviso)} />
        <Cartao titulo="O que você quer receber" explicacao="Depois dá para escolher aviso por aviso.">
          <div className={estilos.grupos}>
            {grupos.map((grupo) => (
              <Interruptor
                key={grupo.id}
                nome={grupo.nome}
                apoio={grupo.resumo}
                ligado={tocados[grupo.id] ?? grupo.algumLigado}
                aoMudar={(ligado) => setTocados((atuais) => ({ ...atuais, [grupo.id]: ligado }))}
              />
            ))}
          </div>
        </Cartao>
        <Cartao titulo="Hora do resumo" explicacao="Os lembretes do dia chegam juntos nessa hora.">
          <CampoHora hora={hora} aoConfirmar={setHoraEscolhida} />
        </Cartao>
      </div>
      <div className={estilos.fim}>
        {falhou && <Falha>Não deu para salvar. Suas escolhas continuam aqui. Tente de novo.</Falha>}
        <Botao aoTocar={salvar} esperando={salvando}>{salvando ? 'Salvando…' : 'Salvar e receber avisos'}</Botao>
      </div>
    </Pagina>
  )
}

/** A API não diz de onde veio o endereço, então a frase só afirma o que dá para conferir. */
function origemDoEmail(email: string | null): string {
  if (!email) return 'O SUAP não informou o seu e-mail. Cadastre um para receber os avisos.'
  if (email.toLowerCase().endsWith('@escolar.ifrn.edu.br')) return 'É o seu e-mail escolar, que veio do SUAP.'
  return 'É neste endereço que tudo chega.'
}

function Pronto() {
  return (
    <Pagina largura="estreita">
      <Mensagem>
        <Titulo aba="Pronto" focar>
          <span className={estilos.marcado}>Pronto.</span> Agora é com a gente.
        </Titulo>
        <p>
          O que já está no SUAP hoje não vira aviso. A partir de agora, você recebe um e-mail quando algo mudar.
        </p>
        <Botao para="/preferencias">Ver minhas preferências</Botao>
      </Mensagem>
    </Pagina>
  )
}
