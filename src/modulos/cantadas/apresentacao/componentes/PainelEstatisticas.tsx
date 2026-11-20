/** PAINEL DE ESTATÍSTICAS (inline) — total, mês atual (top 10) e 6 meses. */
import type { EstatisticasGerais } from '../../dominio/estatisticas';

export function PainelEstatisticas({ estatisticas }: { estatisticas: EstatisticasGerais }) {
  const maior = Math.max(1, ...estatisticas.porMes.map((m) => m.quantidade));

  return (
    <div>
      <div className="ct-stbox">
        <b>📊 Geral: {estatisticas.total} registro(s) · 📅 de {estatisticas.nomeDoMesAtual}: {estatisticas.totalDoMes}</b>
        {estatisticas.topDoMes.length ? (
          estatisticas.topDoMes.map(([titulo, vezes], i) => (
            <div className="ct-st-r" key={titulo}>
              <span>{i + 1}. {titulo}</span>
              <b>{vezes}×</b>
            </div>
          ))
        ) : (
          <div className="ct-st-r"><span>Nenhuma música registrada neste mês.</span></div>
        )}
      </div>
      <div className="ct-stbox">
        <b>📈 Músicas por mês (últimos 6)</b>
        {estatisticas.porMes.map((mes) => (
          <div className="ct-st-bar" key={mes.rotulo}>
            <span>{mes.rotulo}</span>
            <i style={{ width: `${Math.round((mes.quantidade / maior) * 100)}%` }} />
            <b>{mes.quantidade}</b>
          </div>
        ))}
      </div>
    </div>
  );
}
