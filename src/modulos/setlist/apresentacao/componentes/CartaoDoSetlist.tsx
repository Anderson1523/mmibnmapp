/**
 * O conteúdo de um setlist: ou a lista simples de músicas, ou os eventos
 * (cada um com suas músicas). Equivale ao cardSetlistSmart do app antigo.
 * As ações de ADM (concluir evento, reorganizar) ficam para a fase de ADM.
 */
import type { CasosDeUsoDoSetlist } from '../../aplicacao/casosDeUsoDoSetlist';
import type { Setlist } from '../../dominio/tipos';
import { dataBR } from '../../dominio/datas';
import { LinhaDoItem } from './LinhaDoItem';

interface Propriedades {
  setlist: Setlist;
  titulo: string;
  contexto: string;
  casos: CasosDeUsoDoSetlist;
}

function LinkYoutube({ url }: { url: string }) {
  return (
    <a className="sl-yt" href={url} target="_blank" rel="noopener">
      ▶ Playlist no YouTube
    </a>
  );
}

export function CartaoDoSetlist({ setlist, titulo, contexto, casos }: Propriedades) {
  const temEventos = !!(setlist.eventos && setlist.eventos.length);

  if (temEventos) {
    return (
      <>
        <div className="card">
          <h3 className="ttl-sl">{titulo}</h3>
          {setlist.eventos!.map((ev, i) => (
            <div className={`pl-evv${ev.concluido ? ' ok' : ''}`} key={ev.id || i}>
              <div className="pl-evv-h">
                <span className="nn">{i + 1}</span>
                <b>{String(ev.nome || 'EVENTO').trim() || 'EVENTO'}</b>
                {ev.data && <span className="dt">{dataBR(ev.data)}</span>}
                {ev.concluido && <span className="tag">✅ Concluído</span>}
              </div>
              <div>
                {ev.itens && ev.itens.length ? (
                  ev.itens.map((id, k) => (
                    <LinhaDoItem key={id + '-' + k} id={id} posicao={k} setlist={setlist} contexto={contexto} casos={casos} />
                  ))
                ) : (
                  <p className="pl-evv-vazio">Nenhuma música neste evento ainda.</p>
                )}
              </div>
            </div>
          ))}
        </div>
        {setlist.youtube && (
          <div className="sl-acts" style={{ marginTop: 10 }}>
            <LinkYoutube url={setlist.youtube} />
          </div>
        )}
      </>
    );
  }

  return (
    <div className="card">
      <h3 className="ttl-sl">{titulo}</h3>
      {setlist.itens.map((id, i) => (
        <LinhaDoItem key={id + '-' + i} id={id} posicao={i} setlist={setlist} contexto={contexto} casos={casos} />
      ))}
      <div className="sl-acts" style={{ margin: '10px 0 0' }}>
        <button className="gold" onClick={() => casos.acoes.abrirItem(setlist.itens[0], contexto)}>
          ▶ Começar pelo 1º
        </button>
        <button onClick={() => casos.acoes.projetarSetlist(contexto)}>📺 Projetar tudo</button>
        {setlist.youtube && <LinkYoutube url={setlist.youtube} />}
      </div>
    </div>
  );
}
