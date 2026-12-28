import { Fragment } from 'react'
import { todosDoGrupo, type GrupoDoAluno } from '../../avisos/avisos'
import { LinkAcao } from '../../componentes/Botao'
import { Interruptor } from '../../componentes/Interruptor'
import { Falha, Salvo } from '../../componentes/Retorno'
import estilos from './CartaoDeGrupo.module.css'
import type { Salvamento } from './useSalvar'

export function CartaoDeGrupo({ grupo, salvamento }: { grupo: GrupoDoAluno; salvamento: Salvamento }) {
  const { salvar, salvo, falhou, tentarDeNovo } = salvamento
  const acao = grupo.algumLigado ? 'Desligar todos' : 'Ligar todos'

  return (
    <section className={estilos.cartao}>
      <div className={estilos.topo}>
        <h2>{grupo.nome}</h2>
        <span className={estilos.acao}>
          {salvo(grupo.id) && <Salvo />}
          <LinkAcao
            rotulo={`${acao} de ${grupo.nome}`}
            aoTocar={() =>
              salvar({
                chave: grupo.id,
                nome: grupo.nome,
                mudanca: { preferencias: todosDoGrupo(grupo, !grupo.algumLigado) },
              })
            }
          >
            {acao}
          </LinkAcao>
        </span>
      </div>
      {falhou(grupo.id) && (
        <div className={estilos.falha}>
          <Falha aoTentar={() => tentarDeNovo(grupo.id)}>Não deu para salvar. Os avisos voltaram a como estavam.</Falha>
        </div>
      )}
      {grupo.avisos.map((aviso) => (
        <Fragment key={aviso.tipo}>
          <Interruptor
            nome={aviso.nome}
            ligado={aviso.ativo}
            salvo={salvo(aviso.tipo)}
            aoMudar={(ativo) =>
              salvar({ chave: aviso.tipo, nome: aviso.nome, mudanca: { preferencias: { [aviso.tipo]: ativo } } })
            }
          />
          {falhou(aviso.tipo) && (
            <div className={estilos.falha}>
              <Falha aoTentar={() => tentarDeNovo(aviso.tipo)}>Não deu para salvar. O aviso voltou a como estava.</Falha>
            </div>
          )}
        </Fragment>
      ))}
    </section>
  )
}
