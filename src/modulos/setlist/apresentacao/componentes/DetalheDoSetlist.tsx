/** Detalhe de um setlist: abas (Esta/Próxima), faixa da semana e os eventos. */
import type { CasosDeUsoDoSetlist } from '../../aplicacao/casosDeUsoDoSetlist';
import { formatarData } from '../../dominio/datas';
import { ehSetlistExtra } from '../../dominio/setlist';
import { CartaoDoSetlist } from './CartaoDoSetlist';

interface Propriedades {
  casos: CasosDeUsoDoSetlist;
  /** 'atual' (esta semana), 'prox' (próxima) ou uma chave slx_/slq_. */
  qual: string;
  aoVoltar: () => void;
  aoTrocarAba: (qual: string) => void;
}

export function DetalheDoSetlist({ casos, qual, aoVoltar, aoTrocarAba }: Propriedades) {
  const ehExtra = ehSetlistExtra(qual);
  const prox = qual === 'prox';
  const sl = casos.obterSetlist(ehExtra ? qual : prox ? 'prox' : '');
  const contexto = ehExtra ? qual : prox ? 'prox' : '';
  const qualEditor = ehExtra ? qual : prox ? 'prox' : '';
  const ehAdmin = casos.acoes.ehAdmin();

  const voltar = (
    <button className="mini-btn" style={{ marginBottom: 12 }} onClick={aoVoltar}>
      ← Voltar
    </button>
  );

  if (ehExtra && !sl) {
    return (
      <div className="page">
        {voltar}
        <div className="empty">
          <div className="big">🎼</div>SETLIST não encontrado.
        </div>
      </div>
    );
  }

  const datas = (sl?.eventos || [])
    .map((x) => String(x.data || '').slice(0, 10))
    .filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x))
    .sort();
  const dt1 = datas.length ? datas[0] : sl?.inicio || '';
  const dt2 = datas.length ? datas[datas.length - 1] : sl?.fim || '';

  const temConteudo = sl && (sl.itens.length || (sl.eventos && sl.eventos.length));

  return (
    <div className="page">
      {voltar}
      <div className="page-ttl">{ehExtra ? '📌 ' + String(sl?.nome || 'SETLIST') : '📅 SETLIST'}</div>

      {!ehExtra && (
        <div className="pl-tabs">
          <button className={!prox ? 'on' : ''} onClick={() => aoTrocarAba('atual')}>
            📅 Esta semana
          </button>
          <button className={prox ? 'on' : ''} onClick={() => aoTrocarAba('prox')}>
            🗓️ Próxima semana {casos.obterSetlist('prox') && <i>●</i>}
          </button>
        </div>
      )}

      {ehAdmin && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
          <button className="mini-btn" style={{ margin: 0 }} onClick={() => casos.acoes.montar(qualEditor)}>
            {ehExtra ? '✏️ Editar SETLIST' : prox ? '✏️ Montar playlist da próxima semana' : '✏️ Montar / editar playlist desta semana'}
          </button>
          <button className="mini-btn" style={{ margin: 0 }} onClick={() => casos.acoes.novoEvento(ehExtra ? qual : prox ? 'prox' : 'atual')}>
            ➕ Novo evento
          </button>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
        <button className="mini-btn" style={{ margin: 0 }} onClick={() => casos.acoes.compartilhar()}>
          📤 Compartilhar
        </button>
        <button className="mini-btn" style={{ margin: 0 }} onClick={() => casos.acoes.projetarSetlist(contexto)}>
          🎬 Projetar setlist
        </button>
      </div>

      {!temConteudo ? (
        <div className="empty">
          <div className="big">🎼</div>
          {ehExtra
            ? 'SETLIST sem músicas e sem eventos ainda.'
            : prox
              ? 'O SETLIST da próxima semana ainda não foi publicado.'
              : 'Nenhum SETLIST publicado para esta semana.'}
        </div>
      ) : (
        <>
          <div className="semana-badge">
            <div className="lbl">{ehExtra ? 'SETLIST · ' + String(sl!.nome || '') : prox ? 'SETLIST DA PRÓXIMA SEMANA' : 'SETLIST DA SEMANA'}</div>
            <div className="dt">
              {formatarData(dt1)} - {formatarData(dt2)}
            </div>
            {(sl!.tema || sl!.textoBase) && (
              <div className="sb-tt">
                {sl!.tema ? '🔥 ' + sl!.tema : ''}
                {sl!.tema && sl!.textoBase ? ' · ' : ''}
                {sl!.textoBase ? '📖 ' + sl!.textoBase : ''}
              </div>
            )}
            {sl!.youtube && (
              <a className="yt-home" href={sl!.youtube} target="_blank" rel="noopener">
                ▶ Playlist do YouTube
              </a>
            )}
          </div>
          <CartaoDoSetlist
            setlist={sl!}
            titulo={
              sl!.eventos && sl!.eventos.length
                ? 'Eventos da semana (' + sl!.itens.length + ' música(s)/hino(s))'
                : 'Ordem dos Eventos da semana (' + sl!.itens.length + ')'
            }
            contexto={contexto}
            casos={casos}
          />
        </>
      )}
    </div>
  );
}
