/**
 * DIAGRAMA DE PIANO (SVG)
 * Teclado com as notas do acorde marcadas (e o baixo em azul).
 * Portado 1:1 do svgPiano do app antigo.
 * `notas`: midis relativos (serão usados para marcar as teclas).
 */
import type { ReactElement } from 'react';

const COR_ACORDE = 'var(--cor-acorde, #a8350a)';
const W = 300, H = 96;
const BRANCAS = [0, 2, 4, 5, 7, 9, 11];
const INI = -12, FIM = 24;

export function DiagramaPiano({ notas, baixo, nomes }: { notas: number[]; baixo?: number | null; nomes: string[] }) {
  const marca = new Set(notas);
  const teclasBrancas: { n: number; x: number }[] = [];
  let x = 0;
  for (let n = INI; n < FIM; n++) {
    const pc = ((n % 12) + 12) % 12;
    if (BRANCAS.includes(pc)) {
      teclasBrancas.push({ n, x });
      x += 1;
    }
  }
  const largura = W / teclasBrancas.length;

  const elementos: ReactElement[] = [];
  let chave = 0;
  const k = () => chave++;

  // Teclas brancas.
  teclasBrancas.forEach((tecla) => {
    const ligada = marca.has(tecla.n);
    const ehBaixo = baixo != null && tecla.n === baixo;
    elementos.push(
      <rect key={k()} x={tecla.x * largura} y={0} width={largura - 1} height={H - 2} rx={2} fill={ligada ? COR_ACORDE : ehBaixo ? '#2e86c1' : '#fff'} stroke="#567" />,
    );
    if (ligada || ehBaixo) {
      elementos.push(
        <text key={k()} x={tecla.x * largura + largura / 2} y={H - 8} fontSize={9} textAnchor="middle" fill="#fff" fontWeight={700}>
          {nomes[((tecla.n % 12) + 12) % 12]}
        </text>,
      );
    }
  });
  // Teclas pretas (por cima).
  for (let n = INI; n < FIM; n++) {
    const pc = ((n % 12) + 12) % 12;
    if (!BRANCAS.includes(pc)) {
      const anterior = teclasBrancas.findIndex((tecla) => tecla.n === n - 1);
      const xx = (anterior + 1) * largura - largura * 0.3;
      const ligada = marca.has(n);
      const ehBaixo = baixo != null && n === baixo;
      elementos.push(
        <rect key={k()} x={xx} y={0} width={largura * 0.6} height={H * 0.6} rx={2} fill={ligada ? COR_ACORDE : ehBaixo ? '#2e86c1' : '#1d2b24'} />,
      );
      if (ligada || ehBaixo) {
        elementos.push(
          <text key={k()} x={xx + largura * 0.3} y={H * 0.6 - 6} fontSize={7.5} textAnchor="middle" fill="#fff" fontWeight={700}>
            {nomes[pc]}
          </text>,
        );
      }
    }
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="ac-svg pn">
      {elementos}
    </svg>
  );
}
