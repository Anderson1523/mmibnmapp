/**
 * RESUMO DO SALDO — o cartão verde no topo, a primeira coisa que se lê.
 * Quem cuida do financeiro vê entradas e saídas.
 * Os demais membros veem o saldo e só as saídas (vindo do resumo do banco).
 */
import { Icone } from '@/compartilhado/apresentacao/componentes/Icone';
import { formatarMesPorExtenso, formatarReais } from '@/compartilhado/dominio/formatacao';
import type { ResumoDoMes, Saldos } from '../../dominio/tipos';

interface PropriedadesDoResumo {
  mes: string;
  saldos: Saldos;
  /** Resumo vindo do banco (só para membros). Enquanto não chega, usa `saldos`. */
  resumoDoBanco: ResumoDoMes | null;
  mostrarEntradas: boolean;
}

export function ResumoDoSaldo({ mes, saldos, resumoDoBanco, mostrarEntradas }: PropriedadesDoResumo) {
  const usarResumo = !mostrarEntradas && resumoDoBanco;
  const saldoDoMes = usarResumo ? resumoDoBanco.entradas - resumoDoBanco.saidas : saldos.saldoDoMes;
  const saidasDoMes = usarResumo ? resumoDoBanco.saidas : saldos.saidasDoMes;
  const saldoTotal = usarResumo ? resumoDoBanco.total : saldos.saldoTotal;

  return (
    <section className="fin-resumo" aria-label="Resumo do saldo">
      <div>
        <p className="fin-resumo__rotulo">Saldo de {formatarMesPorExtenso(mes)}</p>
        <p className="fin-resumo__saldo">{formatarReais(saldoDoMes)}</p>
        {saldoDoMes < 0 && <span className="fin-resumo__negativo">Saiu mais do que entrou</span>}
      </div>

      <div className="fin-resumo__colunas">
        {mostrarEntradas && (
          <div className="fin-resumo__bloco">
            <span className="fin-resumo__bloco-rotulo"><Icone nome="seta-cima" tamanho={14} /> Entradas</span>
            <span className="fin-resumo__bloco-valor">{formatarReais(saldos.entradasDoMes)}</span>
          </div>
        )}
        <div className="fin-resumo__bloco">
          <span className="fin-resumo__bloco-rotulo"><Icone nome="seta-baixo" tamanho={14} /> Saídas</span>
          <span className="fin-resumo__bloco-valor">{formatarReais(saidasDoMes)}</span>
        </div>
      </div>

      <div className="fin-resumo__rodape">
        <span>Acumulado: <b>{formatarReais(saldoTotal)}</b></span>
        <span className="fin-ao-vivo">ao vivo</span>
      </div>
    </section>
  );
}
