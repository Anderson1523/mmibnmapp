/**
 * DIAGRAMA DE VIOLÃO (SVG)
 * Desenha o braço com as casas, os dedos, a pestana e as cordas soltas/abafadas.
 * Portado 1:1 do svgViolao do app antigo (mesma geometria).
 * `casas`: 6 valores (−1 = abafada, 0 = solta, >0 = casa).
 */
import type { ReactElement } from 'react';

const COR_ACORDE = 'var(--cor-acorde, #a8350a)';
const W = 126, H = 150, X0 = 28, Y0 = 26, DX = 17, DY = 24;

export function DiagramaViolao({ casas }: { casas: number[] }) {
  const presas = casas.filter((x) => x > 0);
  const menor = presas.length ? Math.min(...presas) : 0;
  const maior = presas.length ? Math.max(...presas) : 0;
  const base = maior <= 4 ? 1 : menor;

  const elementos: ReactElement[] = [];
  let chave = 0;
  const k = () => chave++;

  // Pestana da casa 1 (traço grosso no topo) OU rótulo da casa base.
  if (base === 1) {
    elementos.push(<rect key={k()} x={X0} y={Y0 - 4} width={DX * 5} height={4} fill="currentColor" />);
  } else {
    elementos.push(
      <text key={k()} x={X0 - 6} y={Y0 + DY / 2 + 4} fontSize={11} textAnchor="end" fill="currentColor">{base}ª</text>,
    );
  }
  // Trastes (horizontais) e cordas (verticais).
  for (let i = 0; i <= 5; i++) {
    elementos.push(<line key={k()} x1={X0} y1={Y0 + i * DY} x2={X0 + DX * 5} y2={Y0 + i * DY} stroke="currentColor" strokeWidth={1} />);
  }
  for (let c = 0; c < 6; c++) {
    elementos.push(<line key={k()} x1={X0 + c * DX} y1={Y0} x2={X0 + c * DX} y2={Y0 + DY * 5} stroke="currentColor" strokeWidth={c < 3 ? 1.4 : 1} />);
  }
  // Pestana: 2+ cordas na mesma casa (a menor) e todas entre elas presas.
  const naBase = casas.map((v, c) => (v === menor && menor > 0 ? c : -1)).filter((c) => c >= 0);
  if (naBase.length >= 2) {
    const a = naBase[0], b = naBase[naBase.length - 1];
    if (casas.slice(a, b + 1).every((v) => v >= menor)) {
      const y = Y0 + (menor - base + 0.5) * DY;
      elementos.push(<rect key={k()} x={X0 + a * DX - 7} y={y - 7} width={(b - a) * DX + 14} height={14} rx={7} fill={COR_ACORDE} />);
    }
  }
  // Pontos dos dedos, × (abafada) e ○ (solta).
  casas.forEach((v, c) => {
    const x = X0 + c * DX;
    if (v < 0) {
      elementos.push(<text key={k()} x={x} y={Y0 - 9} fontSize={12} textAnchor="middle" fill="#b33">×</text>);
    } else if (v === 0) {
      elementos.push(<circle key={k()} cx={x} cy={Y0 - 12} r={4.5} fill="none" stroke="currentColor" strokeWidth={1.4} />);
    } else {
      const y = Y0 + (v - base + 0.5) * DY;
      elementos.push(<circle key={k()} cx={x} cy={y} r={7} fill={COR_ACORDE} />);
    }
  });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="ac-svg">
      {elementos}
    </svg>
  );
}
