import { useEffect } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router'
import { ApagarConta } from './fluxos/apagar-conta/ApagarConta'
import { Entrada } from './fluxos/entrada/Entrada'
import { NaoEncontrada } from './fluxos/nao-encontrada/NaoEncontrada'
import { Preferencias } from './fluxos/preferencias/Preferencias'
import { PrimeirosPassos } from './fluxos/primeiros-passos/PrimeirosPassos'
import { TelaDoTermo } from './fluxos/termo/TelaDoTermo'
import { ComSessao } from './sessao/ComSessao'

export function App() {
  useComecarNoTopo()
  return (
    <Routes>
      <Route path="/" element={<Entrada />} />
      <Route path="/termo" element={<TelaDoTermo />} />
      <Route path="/primeiros-passos" element={<ComSessao><PrimeirosPassos /></ComSessao>} />
      <Route path="/preferencias" element={<ComSessao><Preferencias /></ComSessao>} />
      <Route path="/apagar-conta" element={<ApagarConta />} />
      <Route path="*" element={<NaoEncontrada />} />
    </Routes>
  )
}

function useComecarNoTopo() {
  const { pathname } = useLocation()
  const tipo = useNavigationType()
  useEffect(() => {
    // No botão voltar, o navegador já devolve a posição anterior.
    if (tipo !== 'POP') window.scrollTo(0, 0)
  }, [pathname, tipo])
}
