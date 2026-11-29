/**
 * VISÃO DE UM HINO DO HCC — cabeçalho, ferramentas, painel de acordes e a
 * cifra em texto (transponível). Usa as classes cc-* do app antigo para ficar
 * idêntica. As ações de ADM (editar cifra, YouTube, setlist) virão depois.
 */
import { useMemo, useState } from 'react';
import { PainelDeAcordes } from '@/modulos/acordes/apresentacao/PainelDeAcordes';
import type { CasosDeUsoDoHcc } from '../../aplicacao/casosDeUsoDoHcc';
import { analisarCifra, transporTextoDoHino } from '../../dominio/cifraTexto';
import { transporTom } from '../../dominio/tom';
import type { HinoHcc } from '../../dominio/tipos';
import { usarRolagem } from '../ganchos/usarRolagem';
import { CifraTexto } from './CifraTexto';

function linkDoYoutube(v: string): string {
  const texto = String(v || '').trim();
  const m = texto.match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/)([A-Za-z0-9_-]{11})/);
  if (m) return 'https://www.youtube.com/watch?v=' + m[1];
  if (/^[A-Za-z0-9_-]{11}$/.test(texto)) return 'https://www.youtube.com/watch?v=' + texto;
  return /^https?:\/\//.test(texto) ? texto : '';
}

/** Os acordes distintos usados na cifra (só das linhas de acordes, não dos
 *  rótulos de seção como [Coro]), na ordem em que aparecem. */
function acordesParaPainel(texto: string): string[] {
  const vistos = new Set<string>();
  for (const linha of analisarCifra(texto, true)) {
    if (linha.tipo !== 'acordes') continue;
    for (const pedaco of linha.pedacos) {
      if (pedaco.tipo === 'acorde' && /^[A-G]/.test(pedaco.valor)) vistos.add(pedaco.valor);
    }
  }
  return [...vistos].slice(0, 30);
}

interface Propriedades {
  hino: HinoHcc;
  anterior?: HinoHcc;
  proximo?: HinoHcc;
  casos: CasosDeUsoDoHcc;
  favoritado: boolean;
  tamanhoDaLetra: number;
  aoVoltar: () => void;
  aoAbrir: (n: number) => void;
  aoFavoritar: () => void;
  aoAjustarFonte: (delta: number) => void;
}

export function HinoHccView(p: Propriedades) {
  const { hino } = p;
  const [passos, setPassos] = useState(0);
  const [mostrarCifras, setMostrarCifras] = useState(true);
  const { rodando, alternar } = usarRolagem();

  const temTexto = !!hino.texto;
  const tomMostrado = hino.tom ? transporTom(hino.tom, passos) : '';
  const textoTransposto = useMemo(() => transporTextoDoHino(hino.texto, passos), [hino.texto, passos]);
  const acordes = useMemo(() => acordesParaPainel(textoTransposto), [textoTransposto]);
  const linkYt = linkDoYoutube(hino.youtube);

  const transpor = (d: number) => setPassos((s) => ((s + d) % 12 + 12) % 12);

  return (
    <div className="page cc-page hcc-page">
      <div className="cc-hbar">
        <button className="ib" onClick={p.aoVoltar}>‹ Hinos</button>
        <button className={`ib ${p.favoritado ? 'fav-on' : ''}`} onClick={p.aoFavoritar} aria-label="Favoritos">{p.favoritado ? '★' : '☆'}</button>
        <span className="sp" />
        <button className="ib" onClick={() => p.aoAjustarFonte(-2)} aria-label="Diminuir letra">A−</button>
        <button className="ib" onClick={() => p.aoAjustarFonte(2)} aria-label="Aumentar letra">A+</button>
      </div>

      <main className="cc-main">
        <div className="cc-head">
          <div className="n">{hino.n}</div>
          <h2>{hino.titulo}</h2>
          <div className="cc-meta">
            {tomMostrado && (
              <span>
                Tom <b>{tomMostrado}</b>
                {passos !== 0 && ` (original ${hino.tom})`}
              </span>
            )}
            <span>HCC</span>
          </div>
        </div>

        <div className="cc-tools">
          <button className="tog" onClick={() => p.casos.abrirEstatisticas(hino.titulo)}>📊 Estatísticas</button>
          {temTexto && (
            <button className="tog" aria-pressed={mostrarCifras} onClick={() => setMostrarCifras((v) => !v)}>Cifras</button>
          )}
          {temTexto && tomMostrado && (
            <span className="chip">
              <button onClick={() => transpor(-1)} aria-label="Baixar meio tom">−</button>
              <span className="lbl">Tom <b>{tomMostrado}</b></span>
              <button onClick={() => transpor(1)} aria-label="Subir meio tom">+</button>
            </span>
          )}
          <button className="tog cc-part" onClick={() => p.casos.abrirPartitura(hino.n)}>📜 PARTITURA</button>
          {linkYt && <a className="tog cc-yt-chip" href={linkYt} target="_blank" rel="noopener">▶ Ouvir no YouTube</a>}
          {temTexto && (
            <button className="tog" aria-pressed={rodando} onClick={alternar}>{rodando ? '⏸ Pausar rolagem' : '▶ Rolagem'}</button>
          )}
        </div>

        {temTexto ? (
          <>
            {mostrarCifras && acordes.length > 0 && <PainelDeAcordes acordes={acordes} />}
            <CifraTexto texto={textoTransposto} mostrarCifras={mostrarCifras} tamanhoDaLetra={p.tamanhoDaLetra} />
          </>
        ) : (
          <div className="cc-missing">
            Ainda não há cifra deste hino no app.
            {hino.site && <><br />Toque em <b>📜 PARTITURA</b> para abrir a cifragem em PDF na Coletânea.</>}
          </div>
        )}

        <nav className="cc-nav">
          {p.anterior ? (
            <a href="#" onClick={(e) => { e.preventDefault(); p.aoAbrir(p.anterior!.n); }}><small>Anterior</small>{p.anterior.n} · {p.anterior.titulo}</a>
          ) : (
            <span />
          )}
          {p.proximo ? (
            <a className="r" href="#" onClick={(e) => { e.preventDefault(); p.aoAbrir(p.proximo!.n); }}><small>Próximo</small>{p.proximo.n} · {p.proximo.titulo}</a>
          ) : (
            <span />
          )}
        </nav>
      </main>
    </div>
  );
}
