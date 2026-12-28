import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { buscarCadastro, enderecoDoLogin, statusDoErro } from '../../api/cliente'
import { GRUPOS } from '../../avisos/avisos'
import { Botao, LinkAcao } from '../../componentes/Botao'
import { Carregando } from '../../componentes/Espera'
import { Marca, Rodape } from '../../componentes/Pagina'
import { Titulo } from '../../componentes/Titulo'
import { useSessao } from '../../sessao/Sessao'
import { avisoDoErro } from './errosDoLogin'
import estilos from './Entrada.module.css'
import { ExemploDeEmail } from './ExemploDeEmail'

const PASSOS = [
  { titulo: 'Aceite o termo', texto: 'Ele diz o que o SUAPE guarda. Sem o seu aceite, nada é guardado.' },
  { titulo: 'Entre com o SUAP', texto: 'O login acontece no próprio SUAP, e você autoriza o SUAPE a consultar os seus dados.' },
  { titulo: 'Escolha os avisos', texto: 'Confira o e-mail, desligue o que não quiser e pronto. Dá para pausar ou apagar tudo quando quiser.' },
]

export function Entrada() {
  const { erro, conferindoContaNova, temSessao } = useVoltaDoLogin()

  // Quem acabou de criar a conta não precisa ver a Entrada piscar antes dos Primeiros passos.
  if (conferindoContaNova) return <Carregando />

  return (
    <div>
      <div className={estilos.topo}>
        <div className={estilos.topoConteudo}>
          <header className={estilos.cabecalho}>
            <Marca />
            {temSessao ? (
              <LinkAcao variante="branca" para="/preferencias">Já tenho conta</LinkAcao>
            ) : (
              <LinkAcao variante="branca" href={enderecoDoLogin()}>Já tenho conta</LinkAcao>
            )}
          </header>
          {erro && (
            <div role="alert" className={estilos.erro}>
              <p>{erro.titulo}</p>
              <p>{erro.texto}</p>
            </div>
          )}
          <div className={estilos.abertura}>
            <div className={estilos.chamada}>
              <Titulo aba="Avisos do SUAP no seu e-mail" className={estilos.titulo}>
                Tudo que o SUAP <span className={estilos.marcado}>esqueceu</span> de te contar.
              </Titulo>
              <p className={estilos.frase}>
                Saiu nota, chegou trabalho ou o restaurante bloqueou? O SUAPE olha o SUAP por você e manda um e-mail.
              </p>
              <div className={estilos.comecar}>
                <Botao variante="amarelo" para="/termo">Começar com o SUAP</Botao>
                <p>Você entra na página do SUAP. A gente nunca vê a sua senha.</p>
              </div>
            </div>
            <ExemploDeEmail />
          </div>
        </div>
      </div>
      <main>
        <section className={estilos.secao}>
          <div className={estilos.bloco}>
            <h2 className={estilos.subtitulo}>O que chega no seu e-mail</h2>
            <div className={estilos.colunas}>
              {GRUPOS.map((grupo) => (
                <section key={grupo.id} className={estilos.grupo}>
                  <h3>{grupo.nome}</h3>
                  <p>{grupo.quando}</p>
                  <ul>
                    {grupo.avisos.map((aviso) => <li key={aviso.tipo}>{aviso.nome}</li>)}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        </section>
        <section className={`${estilos.secao} ${estilos.branca}`}>
          <div className={estilos.bloco}>
            <h2 className={estilos.subtitulo}>Você configura uma vez</h2>
            <ol className={estilos.colunas}>
              {PASSOS.map((passo, indice) => (
                <li key={passo.titulo} className={estilos.passo}>
                  <span aria-hidden="true">{indice + 1}</span>
                  <h3>{passo.titulo}</h3>
                  <p>{passo.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section className={estilos.secao}>
          <div className={estilos.fim}>
            <h2 className={estilos.subtitulo}>O SUAPE só lê. Ele não muda nada no seu SUAP.</h2>
            <Botao para="/termo">Começar com o SUAP</Botao>
          </div>
        </section>
      </main>
      <Rodape />
    </div>
  )
}

/**
 * A API devolve o aluno para cá depois do login, com ?novo=1 na conta nova ou
 * ?erro= na falha. O erro vem antes de tudo: quem já tinha sessão e falhou ao
 * entrar de novo precisa ver o que deu errado, e não ser levado embora.
 */
function useVoltaDoLogin() {
  const [parametros] = useSearchParams()
  // Lidos uma vez só, porque o endereço é limpo logo depois.
  const [codigo] = useState(() => parametros.get('erro'))
  const [contaNova] = useState(() => parametros.get('novo') === '1')
  const [conferindo, setConferindo] = useState(true)
  const { estado, guardar, encerrar } = useSessao()
  const navegar = useNavigate()

  useEffect(() => {
    if (codigo === 'termo_pendente') {
      navegar('/termo', { replace: true, state: { faltaAceitar: true } })
      return
    }
    // Atualizar a página não pode repetir um erro antigo nem guardar o sinal de conta nova.
    if (codigo !== null || contaNova) window.history.replaceState(window.history.state, '', '/')

    let ignorar = false
    buscarCadastro().then(
      (cadastro) => {
        if (ignorar) return
        guardar(cadastro)
        if (codigo === null) navegar(contaNova ? '/primeiros-passos' : '/preferencias', { replace: true })
      },
      (erro) => {
        if (ignorar) return
        if (statusDoErro(erro) === 401) encerrar()
        setConferindo(false)
      },
    )
    return () => {
      ignorar = true
    }
  }, [codigo, contaNova, navegar, guardar, encerrar])

  return {
    erro: codigo !== null && codigo !== 'termo_pendente' ? avisoDoErro(codigo) : null,
    conferindoContaNova: contaNova && codigo === null && conferindo,
    temSessao: estado.tipo === 'aberta',
  }
}
