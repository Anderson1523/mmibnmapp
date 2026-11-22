/**
 * CIFRA DO HINO — desenha as partes com os acordes alinhados às sílabas.
 * Usa as classes cc-* do app antigo (já presentes na página), então fica
 * idêntica à versão atual. O "fixGaps" mede e marca as sílabas partidas
 * (para mostrar o hífen) depois de desenhar.
 */
import { Fragment, useLayoutEffect, useRef } from 'react';
import { usarAcordes } from '@/modulos/acordes/apresentacao/contexto';
import { alinharLinha } from '../../dominio/linha';
import { linhaParaMostrar, type EdicoesDoCantor } from '../../dominio/edicoes';
import type { Hino } from '../../dominio/tipos';

interface Propriedades {
  hino: Hino;
  passos: number;
  bemois: boolean;
  edicoes: EdicoesDoCantor;
  mostrarCifras: boolean;
  tamanhoDaLetra: number;
}

/** Marca com "gap" as sílabas cuja caixa é mais larga que o texto (ficou partida). */
function ajustarHifens(song: HTMLElement) {
  song.querySelectorAll('.cc-song .w, .w').forEach((palavra) => {
    const pedacos = palavra.querySelectorAll('.p');
    pedacos.forEach((pedaco, i) => {
      pedaco.classList.remove('gap');
      if (i < pedacos.length - 1) {
        const texto = pedaco.querySelector('.t');
        if (texto?.firstChild) {
          const alcance = document.createRange();
          alcance.selectNodeContents(texto);
          if (pedaco.getBoundingClientRect().width - alcance.getBoundingClientRect().width > 6) {
            pedaco.classList.add('gap');
          }
        }
      }
    });
  });
}

export function Cifra({ hino, passos, bemois, edicoes, mostrarCifras, tamanhoDaLetra }: Propriedades) {
  const ref = useRef<HTMLDivElement>(null);
  const { abrirAcorde } = usarAcordes();

  useLayoutEffect(() => {
    if (ref.current) ajustarHifens(ref.current);
  });

  let numeroDaEstrofe = 0;
  const classe = `cc-song${mostrarCifras ? '' : ' nochords'}`;

  return (
    <div ref={ref} className={classe} style={{ ['--cc-fs' as string]: `${tamanhoDaLetra}px` }}>
      {hino.partes.map((parte, pi) => {
        const ehCoro = parte.tipo === 'coro';
        const rotulo = ehCoro ? 'Coro' : String(++numeroDaEstrofe);
        return (
          <section className={`cc-part cc-${parte.tipo}`} key={pi}>
            <span className="pn">{rotulo}</span>
            {parte.linhas.map((_, li) => {
              const palavras = alinharLinha(linhaParaMostrar(hino, pi, li, edicoes), passos, bemois);
              return (
                <p className="ln" data-pi={pi} data-li={li} key={li}>
                  {palavras.map((palavra, wi) => (
                    <Fragment key={wi}>
                      {wi > 0 ? ' ' : null}
                      <span className="w">
                        {palavra.map((pedaco, pj) => (
                          <span className="p" data-pos={pedaco.pos} data-ci={pedaco.ci} key={pj}>
                            <span className="c" onClick={pedaco.acorde ? () => abrirAcorde(pedaco.acorde!) : undefined}>{pedaco.acorde ?? ''}</span>
                            <span className="t">{pedaco.texto}</span>
                          </span>
                        ))}
                      </span>
                    </Fragment>
                  ))}
                </p>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
