/**
 * MÓDULO DO PROJETOR (Modo Culto)
 * Monta o overlay React no fim do body e assume as funções window.projetar…
 * que o setlist e as telas de música/hino chamam.
 */
import { createRoot } from 'react-dom/client';
import { obterItensDoSetlist } from '@/ponte/appAntigo';
import { ControladorDoProjetor } from './apresentacao/ControladorDoProjetor';
import { abrirProjecao, fecharProjecao, projecaoAberta, type GrupoParaProjetar } from './apresentacao/estado';
import { gerarSlides, tituloDoItem } from './infraestrutura/montarSlides';

function grupoDoItem(id: string): GrupoParaProjetar {
  return { titulo: tituloDoItem(id), slides: gerarSlides(id) };
}

export function iniciarModuloProjetor(): void {
  const raiz = document.createElement('div');
  raiz.id = 'projetor-raiz';
  document.body.appendChild(raiz);
  createRoot(raiz).render(<ControladorDoProjetor />);

  const w = window as unknown as {
    projetar?: (id: string) => void;
    projetarSetlist?: (ctx: string) => void;
    projetarSeAberto?: (id: string) => boolean;
    fecharProjetor?: () => void;
  };
  w.projetar = (id) => abrirProjecao([grupoDoItem(String(id))]);
  w.projetarSetlist = (ctx) => {
    const c = String(ctx || '');
    const qual = c.indexOf('slx_') === 0 || c.indexOf('slq_') === 0 ? c : c === 'prox' ? 'prox' : '';
    abrirProjecao(obterItensDoSetlist(qual).map((id) => grupoDoItem(id)));
  };
  w.projetarSeAberto = (id) => {
    if (!projecaoAberta()) return false;
    abrirProjecao([grupoDoItem(String(id))]);
    return true;
  };
  w.fecharProjetor = () => fecharProjecao();
}
