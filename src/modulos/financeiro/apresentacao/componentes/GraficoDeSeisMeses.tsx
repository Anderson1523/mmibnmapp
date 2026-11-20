/**
 * GRÁFICO DE BARRAS DOS ÚLTIMOS 6 MESES
 * Verde = entradas, vermelho = saídas. Membros veem só as saídas.
 */
import { formatarReais } from '@/compartilhado/dominio/formatacao';
import type { MesDoGrafico } from '../../dominio/tipos';

function alturaEmPorcentagem(valor: number, maior: number): string {
  return `${Math.round((valor * 100) / maior)}%`;
}

export function GraficoDeSeisMeses({ meses, mostrarEntradas }: { meses: MesDoGrafico[]; mostrarEntradas: boolean }) {
  const valores = meses.flatMap((mes) => (mostrarEntradas ? [mes.entradas, mes.saidas] : [mes.saidas]));
  const maiorValor = Math.max(1, ...valores);
  const mesAtual = meses[meses.length - 1];

  return (
    <section className="ui-cartao" aria-label="Gráfico dos últimos 6 meses">
      <h2 className="ui-cartao__titulo">{mostrarEntradas ? 'Entradas e saídas' : 'Saídas'} nos últimos 6 meses</h2>
      <div className="fin-grafico">
        {meses.map((mes, posicao) => (
          <div className={`fin-grafico__mes${posicao === meses.length - 1 ? ' fin-grafico__mes--atual' : ''}`} key={mes.rotulo}>
            <div className="fin-grafico__barras">
              {mostrarEntradas && (
                <i
                  className="fin-grafico__barra fin-grafico__barra--entrada"
                  style={{ height: alturaEmPorcentagem(mes.entradas, maiorValor) }}
                  title={`Entradas: ${formatarReais(mes.entradas)}`}
                />
              )}
              <i
                className="fin-grafico__barra fin-grafico__barra--saida"
                style={{ height: alturaEmPorcentagem(mes.saidas, maiorValor) }}
                title={`Saídas: ${formatarReais(mes.saidas)}`}
              />
            </div>
            <span className="fin-grafico__rotulo">{mes.rotulo}</span>
          </div>
        ))}
      </div>
      <div className="fin-legenda">
        {mostrarEntradas && (
          <span><i className="fin-grafico__barra--entrada" /> Entradas no mês: <b>{formatarReais(mesAtual?.entradas)}</b></span>
        )}
        <span><i className="fin-grafico__barra--saida" /> Saídas no mês: <b>{formatarReais(mesAtual?.saidas)}</b></span>
      </div>
    </section>
  );
}
