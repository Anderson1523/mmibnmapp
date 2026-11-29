/** Uma linha de música/hino na lista do setlist (clicável → abre o item). */
import type { CasosDeUsoDoSetlist } from '../../aplicacao/casosDeUsoDoSetlist';
import type { Setlist } from '../../dominio/tipos';
import { rotuloSemitom, tomTransposto } from '../../dominio/toms';

interface Propriedades {
  id: string;
  posicao: number;
  setlist: Setlist;
  contexto: string;
  casos: CasosDeUsoDoSetlist;
}

export function LinhaDoItem({ id, posicao, setlist, contexto, casos }: Propriedades) {
  const info = casos.info(id);
  const disponivel = casos.disponibilidade(id);
  const v = (setlist.tons || {})[id] || 0;

  let tom = '';
  if (v && info.hino && info.tom) tom = 'Tom ' + tomTransposto(info.tom, v);
  else if (v) tom = 'Tom ' + rotuloSemitom(v);

  return (
    <div className="song-row sl-item" onClick={() => casos.acoes.abrirItem(id, contexto)}>
      <span className="ord">{posicao + 1}</span>
      <div className="s-ic">
        <i>{info.ic}</i>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="s-nm">{info.t}</div>
        <div className="s-ar">
          {info.s} {disponivel.length > 0 && <span className="sl-ok">{disponivel.join(' · ')}</span>}
        </div>
      </div>
      {tom && <span className="sl-tom">{tom}</span>}
    </div>
  );
}
