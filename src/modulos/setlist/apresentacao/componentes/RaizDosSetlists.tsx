/**
 * Tela raiz do SETLIST: os setlists agrupados por SEMANA (quem manda é a data).
 * "Esta semana" e "Próxima semana" sempre aparecem; as demais vêm por data.
 * Porte fiel do slLista/slCard do app antigo (extras.js).
 */
import type { CasosDeUsoDoSetlist } from '../../aplicacao/casosDeUsoDoSetlist';
import type { SetlistComData } from '../../dominio/setlist';
import { NOME_GENERICO } from '../../dominio/setlist';
import { deslocarISO, formatarData } from '../../dominio/datas';

interface Propriedades {
  casos: CasosDeUsoDoSetlist;
  aoAbrir: (contexto: string) => void;
}

function periodo(a: string, b: string): string {
  return formatarData(a) + (b && b !== a ? ' - ' + formatarData(b) : '');
}

function rotuloDaSemana(semana: string, W0: string, W1: string): string {
  if (semana === W0) return 'Esta semana';
  if (semana === W1) return 'Próxima semana';
  return 'Semana de ' + formatarData(semana);
}

function Cartao({
  item,
  titulo,
  contexto,
  classe,
  ehAdmin,
  aoAbrir,
  aoEditar,
}: {
  item: SetlistComData;
  titulo: string;
  contexto: string;
  classe: string;
  ehAdmin: boolean;
  aoAbrir: (c: string) => void;
  aoEditar: (qual: string) => void;
}) {
  const s = item.setlist;
  const k = item.chave;
  const evs = (s.eventos || []).length;
  const estado =
    k.indexOf('slq_') === 0 ? '📋 programado' : k.indexOf('slx_') === 0 ? '📌 rascunho' : '✓ publicado';
  const nome = String(s.nome || '').trim();
  const mostraNome = !!nome && !NOME_GENERICO.test(nome) && nome.toLowerCase() !== titulo.toLowerCase();
  const meta = [estado, (s.itens || []).length + ' música(s)', evs ? evs + ' evento(s)' : '']
    .filter(Boolean)
    .join(' · ');

  return (
    <div className={`slc ${classe}`} onClick={() => aoAbrir(contexto)}>
      <div className="slc-l">
        <div className="slc-t">{titulo}</div>
        {mostraNome && <div className="slc-n">📌 {nome}</div>}
        <div className="slc-d">{periodo(item.d0, item.d1)}</div>
        <div className="slc-m">{meta}</div>
        {(s.tema || s.textoBase) && (
          <div className="slc-tt">
            {s.tema ? '🔥 ' + s.tema : ''}
            {s.tema && s.textoBase ? ' · ' : ''}
            {s.textoBase ? '📖 ' + s.textoBase : ''}
          </div>
        )}
        {ehAdmin && (
          <button
            className="mini-btn slc-ed"
            onClick={(e) => {
              e.stopPropagation();
              aoEditar(contexto === 'atual' ? '' : contexto);
            }}
          >
            ✏️ Editar
          </button>
        )}
      </div>
      <span className="slc-s">›</span>
    </div>
  );
}

export function RaizDosSetlists({ casos, aoAbrir }: Propriedades) {
  const ehAdmin = casos.acoes.ehAdmin();
  const { W0, W1, semanas, anteriores } = casos.listarPorSemana();

  return (
    <div className="page">
      <div className="page-ttl">📅 SETLIST</div>
      <div className="slc-dica">Toque em um SETLIST para ver os eventos.</div>
      {ehAdmin && (
        <div className="slc-bts">
          <button className="mini-btn" onClick={() => casos.acoes.montar('')}>
            ✏️ Montar esta semana
          </button>
          <button className="mini-btn" onClick={() => casos.acoes.montar('prox')}>
            🗓️ Montar próxima semana
          </button>
          <button className="mini-btn slc-novo" onClick={() => casos.acoes.criarNovo()}>
            ➕ Novo SETLIST
          </button>
        </div>
      )}

      {semanas.map(({ semana, lista }) => {
        const rot = rotuloDaSemana(semana, W0, W1);
        const classe = semana === W0 ? 'slc-at' : semana === W1 ? 'slc-px' : 'slc-fut';
        if (!lista.length) {
          const fim = deslocarISO(semana, 6);
          return (
            <div className={`slc slc-vazio ${classe}`} key={semana}>
              <div className="slc-l">
                <div className="slc-t">{rot}</div>
                <div className="slc-d">{periodo(semana, fim)}</div>
                <div className="slc-m">ainda não publicado</div>
                {ehAdmin && (
                  <button className="mini-btn slc-ed" onClick={() => casos.acoes.montar(semana === W0 ? '' : 'prox')}>
                    ✏️ Montar agora
                  </button>
                )}
              </div>
            </div>
          );
        }
        return lista.map((item, i) => {
          const slx = /^sl[xq]_/.test(item.chave);
          const contexto =
            i === 0
              ? semana === W0
                ? 'atual'
                : semana === W1
                  ? 'prox'
                  : slx
                    ? item.chave
                    : 'prox'
              : slx
                ? item.chave
                : item.chave === 'setlist'
                  ? 'atual'
                  : 'prox';
          const titulo = i === 0 ? rot : (String(item.setlist.nome || '').trim() || 'SETLIST') + ' · ' + rot;
          return (
            <Cartao
              key={item.chave}
              item={item}
              titulo={titulo}
              contexto={contexto}
              classe={classe + (i ? ' slc-sub' : '')}
              ehAdmin={ehAdmin}
              aoAbrir={aoAbrir}
              aoEditar={casos.acoes.montar}
            />
          );
        });
      })}

      {ehAdmin && anteriores.length > 0 && (
        <details className="slc-ant">
          <summary>Anteriores ({anteriores.length})</summary>
          {anteriores.map((item) => (
            <Cartao
              key={item.chave}
              item={item}
              titulo={String(item.setlist.nome || '').trim() || 'SETLIST'}
              contexto={item.chave}
              classe="slc-old"
              ehAdmin={ehAdmin}
              aoAbrir={aoAbrir}
              aoEditar={casos.acoes.montar}
            />
          ))}
        </details>
      )}
    </div>
  );
}
