/** Um item da lista do histórico: música, artista, selo, YouTube e estatísticas. */
import type { SeloDoTitulo } from '../../aplicacao/portas';
import type { RegistroDerivado } from '../../dominio/tipos';

const TEXTO_DO_SELO: Record<Exclude<SeloDoTitulo, ''>, string> = {
  cifra: 'cifra ✓',
  'sem-cifra': 'sem cifra',
  hino: '📖 hino',
};

interface Propriedades {
  derivado: RegistroDerivado;
  selo: SeloDoTitulo;
  mostrarMeta: boolean;
  aoAbrir: () => void;
  aoVerEstatisticas: () => void;
}

export function ItemDaCantada({ derivado, selo, mostrarMeta, aoAbrir, aoVerEstatisticas }: Propriedades) {
  const m = derivado.registro;
  const temTom = m.t && !/^x+$/i.test(String(m.t).trim());

  return (
    <li>
      <button type="button" className="ct-item" onClick={aoAbrir}>
        <span className="ct-item__corpo">
          <span className="ct-item__t">{m.m}</span>
          <span className="ct-item__a">
            {derivado.artista}
            {derivado.cantor && ` · 🎤 ${derivado.cantor}`}
            {temTom && ` · Tom ${m.t}`}
          </span>
          {mostrarMeta && (
            <span className="ct-item__meta">
              {derivado.data} · {derivado.culto}
              {derivado.evento !== 'Culto regular' && ` · ${derivado.evento}`}
            </span>
          )}
        </span>
        <span className="ct-item__lado">
          {selo && <span className={`ct-badge${selo === 'cifra' ? ' ct-badge--cifra' : ''}`}>{TEXTO_DO_SELO[selo]}</span>}
          {m.w && (
            <a className="ct-yt" href={m.w} target="_blank" rel="noopener" onClick={(e) => e.stopPropagation()}>▶ YouTube</a>
          )}
          <button type="button" className="ct-stats" onClick={(e) => { e.stopPropagation(); aoVerEstatisticas(); }}>📊 Estatísticas</button>
        </span>
      </button>
    </li>
  );
}
