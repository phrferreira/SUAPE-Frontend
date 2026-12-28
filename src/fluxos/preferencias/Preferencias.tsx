import { useState } from 'react'
import { sair, statusDoErro } from '../../api/cliente'
import { gruposDoAluno } from '../../avisos/avisos'
import { horaDoResumo, saudacao } from '../../avisos/cadastro'
import { LinkAcao } from '../../componentes/Botao'
import { CampoHora } from '../../componentes/CampoHora'
import { Cartao } from '../../componentes/Cartao'
import { Pagina } from '../../componentes/Pagina'
import { Falha, Salvo } from '../../componentes/Retorno'
import { Titulo } from '../../componentes/Titulo'
import { useAtualizarAoVoltar, useSessao } from '../../sessao/Sessao'
import { CartaoDeEmail } from '../trocar-email/CartaoDeEmail'
import { CartaoDeGrupo } from './CartaoDeGrupo'
import { FaixaDeSituacao, FaixaDoTermo } from './Faixas'
import estilos from './Preferencias.module.css'
import { useSalvar } from './useSalvar'

export function Preferencias() {
  useAtualizarAoVoltar()
  const salvamento = useSalvar()
  const { exibido, falado, salvar } = salvamento
  const { saindo, falhouAoSair, aoSair } = useSair()

  return (
    <Pagina
      largura="larga"
      acao={<LinkAcao variante="branca" aoTocar={aoSair} esperando={saindo}>Sair</LinkAcao>}
    >
      <p role="status" className="so-leitor">{falado}</p>
      {falhouAoSair && <Falha>Não deu para sair. Você continua com a conta aberta. Tente de novo.</Falha>}
      <Titulo aba="Preferências">{saudacao(exibido)}</Titulo>
      <div className={estilos.blocos}>
        {exibido.termo_pendente && <FaixaDoTermo avisosContinuam={exibido.status === 'ativo'} />}
        <FaixaDeSituacao cadastro={exibido} salvamento={salvamento} />
        <div className={estilos.colunas}>
          <div className={estilos.lado}>
            <CartaoDeEmail titulo="E-mail dos avisos" explicacao="É nele que tudo chega." />
            <Cartao titulo="Resumo do dia" explicacao="Junta os lembretes num e-mail só.">
              <div className={estilos.hora}>
                <CampoHora
                  hora={horaDoResumo(exibido)}
                  aoConfirmar={(hora) => salvar({ chave: 'hora', nome: 'hora do resumo', mudanca: { hora_resumo: hora } })}
                />
                {salvamento.salvo('hora') && <Salvo />}
              </div>
              {salvamento.falhou('hora') && (
                <Falha aoTentar={() => salvamento.tentarDeNovo('hora')}>
                  Não deu para salvar. A hora continua {horaDoResumo(exibido)}.
                </Falha>
              )}
            </Cartao>
          </div>
          <div className={estilos.grupos}>
            {gruposDoAluno(exibido).map((grupo) => (
              <CartaoDeGrupo key={grupo.id} grupo={grupo} salvamento={salvamento} />
            ))}
          </div>
        </div>
        <section className={estilos.apagar}>
          <p>Não quer mais usar o SUAPE? Você pode apagar a conta e todos os seus dados.</p>
          <LinkAcao variante="perigo" para="/apagar-conta">Apagar minha conta</LinkAcao>
        </section>
      </div>
    </Pagina>
  )
}

function useSair() {
  const { encerrar, emFila } = useSessao()
  const [saindo, setSaindo] = useState(false)
  const [falhouAoSair, setFalhouAoSair] = useState(false)

  async function aoSair() {
    setSaindo(true)
    setFalhouAoSair(false)
    try {
      await emFila(sair)
      encerrar()
    } catch (erro) {
      if (statusDoErro(erro) === 401) return encerrar()
      setFalhouAoSair(true)
      setSaindo(false)
    }
  }

  return { saindo, falhouAoSair, aoSair }
}
