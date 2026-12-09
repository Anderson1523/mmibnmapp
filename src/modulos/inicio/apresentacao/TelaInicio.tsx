/**
 * INÍCIO (React)
 * Saudação, destaque do SETLIST desta semana, aniversariantes do dia,
 * atalhos, "você está na escala", a ordem dos eventos da semana e o aviso
 * do SETLIST da próxima semana.
 * Reaproveita as classes visuais da casca (.semana-badge, .pl-acesso…) e o
 * cartão de eventos do módulo SETLIST.
 */
import '@/compartilhado/apresentacao/estilos/tema.css';
import { CartaoDoSetlist } from '@/modulos/setlist/apresentacao/componentes/CartaoDoSetlist';
import '@/modulos/setlist/apresentacao/setlist.css';
import { formatarData } from '@/modulos/setlist/dominio/datas';
import type { CasosDeUsoDoInicio, DestaqueDaSemana } from '../aplicacao/casosDeUsoDoInicio';
import { linkDeParabens, type Aniversariante } from '../dominio/aniversarios';

/** "DD/MM - DD/MM" (ou só "DD/MM" quando é um dia só). */
function periodo(inicio: string, fim: string): string {
  return formatarData(inicio) + (fim && fim !== inicio ? ` - ${formatarData(fim)}` : '');
}

function Destaque({ destaque, casos }: { destaque: DestaqueDaSemana; casos: CasosDeUsoDoInicio }) {
  if (destaque.tipo === 'nenhum') {
    return (
      <div className="card">
        <div className="empty" style={{ padding: 20 }}>
          <div className="big">🎼</div>
          Nenhum SETLIST publicado ainda.
        </div>
      </div>
    );
  }
  const verCompleto = (
    <span className="pl-home-lk" role="button" tabIndex={0} onClick={() => casos.irPara('playlist')}>
      Ver SETLIST completo ›
    </span>
  );
  if (destaque.tipo !== 'setlist') {
    return (
      <div className="semana-badge">
        <div className="lbl">SETLIST · ESTA SEMANA</div>
        <div className="dt" style={{ fontSize: 20 }}>
          {periodo(destaque.inicio, destaque.fim)}
        </div>
        <div className="sb-tt">{destaque.tipo === 'carregando' ? '⏳ Atualizando…' : 'Ainda não publicado.'}</div>
        {destaque.tipo === 'nao-publicado' && verCompleto}
      </div>
    );
  }
  const { setlist } = destaque;
  return (
    <div className="semana-badge">
      <div className="lbl">SETLIST · ESTA SEMANA</div>
      <div className="dt">{periodo(destaque.inicio, destaque.fim)}</div>
      {setlist.youtube && (
        <a className="yt-home" href={setlist.youtube} target="_blank" rel="noopener noreferrer">
          ▶ Playlist do YouTube
        </a>
      )}
      {(setlist.tema || setlist.textoBase) && (
        <div className="sb-tt">
          {setlist.tema && `🔥 ${setlist.tema}`}
          {setlist.tema && setlist.textoBase && ' · '}
          {setlist.textoBase && `📖 ${setlist.textoBase}`}
        </div>
      )}
      {verCompleto}
    </div>
  );
}

function Aniversariantes({ lista }: { lista: Aniversariante[] }) {
  if (!lista.length) return null;
  return (
    <div className="card av-aniv">
      <h3>🎂 Aniversariante de hoje</h3>
      {lista.map(({ usuario, emDias }) => {
        const parabens = emDias === 0 ? linkDeParabens(usuario) : '';
        return (
          <div className={`av-an${emDias === 0 ? ' hj' : ''}`} key={usuario.id}>
            {usuario.foto ? (
              <img src={usuario.foto} alt="" />
            ) : (
              <span className="ini">{(usuario.nome || '?').charAt(0).toUpperCase()}</span>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <b>{usuario.nome}</b>
              <small>🎉 Hoje!</small>
            </div>
            {parabens && (
              <a className="av-wa" target="_blank" rel="noopener noreferrer" href={parabens}>
                Dar parabéns
              </a>
            )}
          </div>
        );
      })}
    </div>
  );
}

const ATALHOS: [string, string][] = [
  ['musicas', '🎵 Músicas'],
  ['favoritos', '⭐ Favoritos'],
  ['escala', '📋 Escala'],
  ['perfil', '👤 Perfil'],
];

export function TelaInicio({ casosDeUso: casos }: { casosDeUso: CasosDeUsoDoInicio }) {
  const destaque = casos.destaqueDaSemana();
  const proxima = casos.proximaSemana();
  const minhasFuncoes = casos.minhasFuncoesNaSemana();

  return (
    <div className="page">
      <div className="page-ttl">Olá, {casos.primeiroNome()}! 👋</div>

      {destaque.tipo !== 'nenhum' && <Destaque destaque={destaque} casos={casos} />}
      <Aniversariantes lista={casos.aniversariantesDeHoje()} />
      {destaque.tipo === 'nenhum' && <Destaque destaque={destaque} casos={casos} />}

      <div className="card">
        <h3>Acesso rápido</h3>
        <div className="pl-acesso">
          {ATALHOS.map(([pagina, texto]) => (
            <button key={pagina} className="mini-btn" onClick={() => casos.irPara(pagina)}>
              {texto}
            </button>
          ))}
        </div>
      </div>

      {minhasFuncoes && (
        <div className="card" style={{ borderLeft: '4px solid var(--dourado)' }}>
          <p style={{ margin: 0, fontSize: 14, color: '#444' }}>
            📍 <b>Você está na escala desta semana</b> — função: <b>{minhasFuncoes}</b>.
          </p>
          <button className="mini-btn" style={{ marginTop: 8 }} onClick={() => casos.irPara('escala')}>
            Ver escala
          </button>
        </div>
      )}

      {destaque.tipo === 'setlist' && (
        <CartaoDoSetlist setlist={destaque.setlist} titulo="Ordem dos Eventos da semana" contexto="" casos={casos.setlist} />
      )}

      {proxima && (
        <div className="card pl-proxcard" role="button" tabIndex={0} onClick={() => casos.abrirSetlist('prox')}>
          <h3>🗓️ SETLIST da próxima semana</h3>
          <p>
            {formatarData(proxima.setlist.inicio)} - {formatarData(proxima.setlist.fim)} · {proxima.setlist.itens.length}{' '}
            música(s)/hino(s)
            {proxima.escalado && (
              <>
                <br />
                <b>📍 Você está escalado(a) — já pode ensaiar!</b>
              </>
            )}
          </p>
          <span className="lk">Ver letras e cifras ›</span>
        </div>
      )}
    </div>
  );
}
