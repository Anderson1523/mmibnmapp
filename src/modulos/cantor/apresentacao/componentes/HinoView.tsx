/**
 * VISÃO DE UM HINO — cabeçalho, ferramentas, cifra (ou letra), rolagem e
 * navegação. Usa as classes cc-* do app antigo (já na página), então fica
 * idêntica à versão atual. As ações de ADM (editar, ao vivo, setlist, link)
 * virão na próxima etapa.
 */
import { useState } from 'react';
import { PainelDeAcordes } from '@/modulos/acordes/apresentacao/PainelDeAcordes';
import type { EdicoesDoCantor } from '../../dominio/edicoes';
import { hinoFoiEditado } from '../../dominio/edicoes';
import { acordesDoHino } from '../../dominio/acordesDoHino';
import type { Hino } from '../../dominio/tipos';
import { usarRolagem } from '../ganchos/usarRolagem';
import { introExiste } from '../intros';
import { Cifra } from './Cifra';

interface Propriedades {
  hino: Hino;
  anterior?: Hino;
  proximo?: Hino;
  passos: number;
  bemois: boolean;
  tomMostrado: string;
  tomDoCultoAtivo: boolean;
  tamanhoDaLetra: number;
  mostrarCifras: boolean;
  favoritado: boolean;
  linkYoutube?: string;
  edicoes: EdicoesDoCantor;
  ehAdmin: boolean;
  velocidade: number;
  mudarVelocidade: (v: number) => void;
  aoVoltar: () => void;
  aoAbrir: (n: number) => void;
  aoFavoritar: () => void;
  aoAlternarCifras: () => void;
  aoTranspor: (delta: number) => void;
  aoTomOriginal: () => void;
  aoAjustarFonte: (delta: number) => void;
  aoPartitura: () => void;
  aoEstatisticas: () => void;
}

function urlDoYoutube(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}

export function HinoView(p: Propriedades) {
  const { hino } = p;
  const [letraExpandida, setLetraExpandida] = useState(false);
  const { rodando, alternar, ajustarVelocidade } = usarRolagem(p.velocidade, p.mudarVelocidade);

  const modoLetra = !p.mostrarCifras && !!hino.letra;
  const editado = p.ehAdmin && hinoFoiEditado(hino.n, p.edicoes);

  return (
    <div className="page cc-page">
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
          <h2>
            {hino.titulo}
            {editado && <span className="ed-mark">editado</span>}
          </h2>
          <div className="cc-meta">
            <span>
              Tom <b>{p.tomMostrado}</b>
              {p.tomDoCultoAtivo && <span className="tom-culto">tom do culto</span>}
              {p.passos !== 0 && ` (original ${hino.tom})`}
            </span>
            {hino.ritmo && <span>Ritmo <b>{hino.ritmo}</b></span>}
          </div>
          {hino.creditos && hino.creditos.length > 0 && (
            <p className="cc-cred">{hino.creditos.map((c, i) => <span key={i}>{i > 0 && <br />}{c}</span>)}</p>
          )}
        </div>

        {introExiste(hino) && (
          <div className="cc-intro">
            <span className="tag">Intro</span>
            <img loading="lazy" src={`cc-intro/p${String(hino.n).padStart(3, '0')}.jpg`} alt={`Introdução do hino ${hino.n}`} onError={(e) => ((e.currentTarget.closest('.cc-intro') as HTMLElement).style.display = 'none')} />
          </div>
        )}
        {hino.missing && <div className="cc-missing">⚠️ {hino.creditos?.[0] || 'Página não incluída no PDF de origem.'}</div>}

        <div className="cc-tools">
          <button className="tog" onClick={p.aoEstatisticas}>📊 Estatísticas</button>
          <button className="tog" aria-pressed={p.mostrarCifras} onClick={p.aoAlternarCifras}>Cifras</button>
          <button className="tog cc-part" onClick={p.aoPartitura}>📜 PARTITURA</button>
          {p.mostrarCifras && (
            <span className="chip">
              <button onClick={() => p.aoTranspor(-1)} aria-label="Baixar meio tom">−</button>
              <span className="lbl">Tom <b>{p.tomMostrado}</b></span>
              <button onClick={() => p.aoTranspor(1)} aria-label="Subir meio tom">+</button>
            </span>
          )}
          {p.passos !== 0 && <button className="tog" onClick={p.aoTomOriginal}>Tom original</button>}
          <button className="tog" aria-pressed={rodando} onClick={alternar}>{rodando ? '⏸ Pausar rolagem' : '▶ Rolagem'}</button>
          {p.linkYoutube && (
            <a className="tog cc-yt-chip" href={urlDoYoutube(p.linkYoutube)} target="_blank" rel="noopener">▶ Ouvir no YouTube</a>
          )}
        </div>

        {p.mostrarCifras && !modoLetra && (
          <PainelDeAcordes acordes={acordesDoHino(hino, p.passos, p.bemois, p.edicoes)} />
        )}

        {modoLetra ? (
          <div className="cc-song" style={{ ['--cc-fs' as string]: `${p.tamanhoDaLetra}px` }}>
            {hino.letra!.split('\n').map((l, i) => <p className="ln" key={i}>{l}</p>)}
          </div>
        ) : (
          <Cifra hino={hino} passos={p.passos} bemois={p.bemois} edicoes={p.edicoes} mostrarCifras={p.mostrarCifras} tamanhoDaLetra={p.tamanhoDaLetra} />
        )}

        {hino.letra && !modoLetra && (
          <div className="cc-letbaix">
            <button className={`tog${letraExpandida ? ' on' : ''}`} onClick={() => setLetraExpandida((v) => !v)}>
              📜 {letraExpandida ? 'OCULTAR LETRA' : 'LETRA DO HINO'}
            </button>
            {letraExpandida && (
              <div className="cc-song" style={{ ['--cc-fs' as string]: `${p.tamanhoDaLetra}px` }}>
                {hino.letra.split('\n').map((l, i) => <p className="ln" key={i}>{l}</p>)}
              </div>
            )}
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

      {rodando && (
        <div className="cc-scrollbar">
          <button id="sb-pause" onClick={alternar} style={{ width: 'auto', padding: '0 14px' }}>⏸ Pausar</button>
          <button onClick={() => ajustarVelocidade(-0.2)} aria-label="Diminuir velocidade">−</button>
          <span className="spd">{p.velocidade.toFixed(1).replace('.', ',')}×</span>
          <button onClick={() => ajustarVelocidade(0.2)} aria-label="Aumentar velocidade">+</button>
          <span className="sp" />
          <button onClick={() => window.scrollTo(0, 0)} aria-label="Voltar ao início">⤒</button>
        </div>
      )}
    </div>
  );
}
