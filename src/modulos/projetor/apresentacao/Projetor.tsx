/**
 * OVERLAY DO PROJETOR (Modo Culto) — porta fiel do abrirProjetor do app antigo.
 * Tela cheia preta, letra grande centralizada, navegação por clique/toque/
 * teclado, ajuste de fonte que encolhe até caber. Usa as classes .proj do CSS
 * legado (injetado pelo culto.js), para ficar idêntico.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { registrarJanelaAberta } from '@/compartilhado/apresentacao/botaoVoltar';
import type { SlidePlano } from './estado';

const CHAVE_ESCALA = 'ibnm_proj_esc';

function lerEscala(): number {
  const v = parseFloat(localStorage.getItem(CHAVE_ESCALA) || '1');
  return isFinite(v) ? v : 1;
}

export function Projetor({ slides, aoFechar }: { slides: SlidePlano[]; aoFechar: () => void }) {
  const [indice, setIndice] = useState(0);
  const [escala, setEscala] = useState(lerEscala);
  const [, forcarRedesenho] = useState(0);
  const projRef = useRef<HTMLDivElement>(null);
  const telaRef = useRef<HTMLDivElement>(null);
  const txtRef = useRef<HTMLDivElement>(null);
  const toqueX = useRef<number | null>(null);

  const total = slides.length;
  const i = Math.min(indice, total - 1);
  const atual = slides[i];

  function andar(delta: number) {
    setIndice((v) => {
      const j = Math.min(v, total - 1) + delta;
      return j < 0 || j >= total ? v : j;
    });
  }
  function mudarEscala(delta: number) {
    setEscala((v) => {
      const n = Math.min(2, Math.max(0.5, Math.round((v + delta) * 10) / 10));
      try {
        localStorage.setItem(CHAVE_ESCALA, String(n));
      } catch {
        /* ignora */
      }
      return n;
    });
  }
  function telaCheia() {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else projRef.current?.requestFullscreen();
    } catch {
      /* ignora */
    }
  }

  // Volta pro 1º slide quando troca o que está sendo projetado.
  useEffect(() => setIndice(0), [slides]);

  // Botão "voltar" do Android fecha o projetor.
  useEffect(() => registrarJanelaAberta(aoFechar), [aoFechar]);

  // Teclado.
  useEffect(() => {
    function aoTeclar(ev: KeyboardEvent) {
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(ev.key)) {
        ev.preventDefault();
        andar(1);
      } else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(ev.key)) {
        ev.preventDefault();
        andar(-1);
      } else if (ev.key === 'Escape') {
        aoFechar();
      }
    }
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, aoFechar]);

  // Mantém a tela ligada.
  useEffect(() => {
    let trava: { release: () => void } | null = null;
    try {
      (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<{ release: () => void }> } }).wakeLock
        ?.request('screen')
        .then((w) => {
          trava = w;
        })
        .catch(() => {});
    } catch {
      /* ignora */
    }
    return () => {
      try {
        trava?.release();
      } catch {
        /* ignora */
      }
    };
  }, []);

  // Re-ajusta ao girar/redimensionar.
  useEffect(() => {
    const aoRedimensionar = () => forcarRedesenho((x) => x + 1);
    window.addEventListener('resize', aoRedimensionar);
    return () => window.removeEventListener('resize', aoRedimensionar);
  }, []);

  // Ajusta o tamanho da letra para caber na tela (igual ao mostra() antigo).
  useLayoutEffect(() => {
    const tela = telaRef.current;
    const t = txtRef.current;
    if (!tela || !t) return;
    let fs = Math.min(window.innerWidth * 0.075, window.innerHeight * 0.09) * escala;
    const maxW = tela.clientWidth * 0.98;
    const maxH = tela.clientHeight * 0.96;
    t.style.fontSize = fs + 'px';
    for (let k = 0; k < 40 && (t.scrollWidth > maxW || t.scrollHeight > maxH) && fs > 12; k++) {
      fs *= 0.93;
      t.style.fontSize = fs + 'px';
    }
  });

  if (!atual) return null;
  const mostrarPontos = total <= 30;

  return (
    <div className="proj" role="dialog" ref={projRef}>
      <div className="bar">
        <span className="tt">{atual.titulo}</span>
        <button className="fm" aria-label="Diminuir letra" onClick={(e) => { e.stopPropagation(); mudarEscala(-0.1); }}>A−</button>
        <button className="fp" aria-label="Aumentar letra" onClick={(e) => { e.stopPropagation(); mudarEscala(0.1); }}>A+</button>
        <button className="fs" aria-label="Tela cheia" onClick={telaCheia}>⛶</button>
        <button className="x" aria-label="Fechar" onClick={aoFechar}>✕</button>
      </div>
      <div
        className="tela"
        ref={telaRef}
        onClick={(e) => (e.clientX < window.innerWidth * 0.33 ? andar(-1) : andar(1))}
        onTouchStart={(e) => { toqueX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (toqueX.current == null) return;
          const dx = e.changedTouches[0].clientX - toqueX.current;
          if (Math.abs(dx) > 50) andar(dx < 0 ? 1 : -1);
          toqueX.current = null;
        }}
      >
        <div className={'txt' + (atual.capa ? ' capa' : '')} ref={txtRef}>
          {atual.rot && <span className="rot">{atual.rot}</span>}
          {atual.txt}
        </div>
      </div>
      <div className="rod">
        <span className="pos">{i + 1}/{total}</span>
        <span className="dots">{mostrarPontos && slides.map((_s, k) => <i key={k} className={k === i ? 'on' : ''} />)}</span>
        <span>toque ▶</span>
      </div>
    </div>
  );
}
