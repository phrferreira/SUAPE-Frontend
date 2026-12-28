import { enderecoDoLogin } from '../../api/cliente'
import type { Cadastro } from '../../api/tipos'
import { Botao, LinkAcao } from '../../componentes/Botao'
import estilos from './Faixas.module.css'
import type { Salvamento } from './useSalvar'

export function FaixaDoTermo({ avisosContinuam }: { avisosContinuam: boolean }) {
  return (
    <section className={estilos.termo}>
      <p>
        <strong>O termo mudou.</strong> {avisosContinuam && 'Seus avisos continuam. '}No próximo login, vamos pedir o seu
        aceite.
      </p>
      <LinkAcao variante="tinta" para="/termo">Ler o termo novo</LinkAcao>
    </section>
  )
}

const TEXTOS = {
  ativo: { titulo: 'Seus avisos estão ligados', texto: 'Quando algo mudar no SUAP, você recebe um e-mail.' },
  semEmail: { titulo: 'Falta um e-mail para os avisos', texto: 'Seus avisos estão ligados, mas nenhum chega até você cadastrar e confirmar um endereço.' },
  pausado: { titulo: 'Seus avisos estão pausados', texto: 'Nada chega no seu e-mail até você ligar de novo.' },
  precisa_login: { titulo: 'Entre de novo com o SUAP', texto: 'Seu acesso ao SUAP venceu e os avisos estão parados até você entrar de novo.' },
}

export function FaixaDeSituacao({ cadastro, salvamento }: { cadastro: Cadastro; salvamento: Salvamento }) {
  const { status } = cadastro
  const { titulo, texto } = TEXTOS[status === 'ativo' && !cadastro.email_aviso ? 'semEmail' : status]
  const pausado = status === 'pausado'

  return (
    <section role="status" className={`${estilos.faixa} ${estilos[status]}`}>
      <div className={estilos.textos}>
        <h2>{titulo}</h2>
        <p>{texto}</p>
        {salvamento.falhou('pausa') && (
          <p role="alert" className={estilos.falha}>
            {pausado
              ? 'Não deu para ligar. Seus avisos continuam pausados. Tente de novo.'
              : 'Não deu para pausar. Seus avisos continuam ligados. Tente de novo.'}
          </p>
        )}
      </div>
      {status === 'precisa_login' ? (
        <Botao variante="amarelo" href={enderecoDoLogin()}>Entrar com o SUAP</Botao>
      ) : (
        <Botao
          variante={pausado ? 'tinta' : 'secundario'}
          esperando={salvamento.esperando('pausa')}
          aoTocar={() => salvamento.salvar({ chave: 'pausa', mudanca: { pausado: !pausado } })}
        >
          {pausado ? 'Ligar avisos' : 'Pausar avisos'}
        </Botao>
      )}
    </section>
  )
}
