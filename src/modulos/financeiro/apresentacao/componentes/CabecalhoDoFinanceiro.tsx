/** CABEÇALHO — título da tela e escolha do mês. */
import { formatarMesPorExtenso } from '@/compartilhado/dominio/formatacao';

interface PropriedadesDoCabecalho {
  mesEscolhido: string;
  mesesDisponiveis: string[];
  aoEscolherMes: (mes: string) => void;
}

export function CabecalhoDoFinanceiro({ mesEscolhido, mesesDisponiveis, aoEscolherMes }: PropriedadesDoCabecalho) {
  return (
    <header className="fin-cabecalho">
      <div>
        <h1 className="fin-cabecalho__titulo">Setor Financeiro</h1>
        <p className="fin-cabecalho__subtitulo">Ofertas e gastos do ministério</p>
      </div>
      <select id="fin-mes" className="fin-mes" aria-label="Mês" value={mesEscolhido} onChange={(evento) => aoEscolherMes(evento.target.value)}>
        {mesesDisponiveis.map((mes) => (
          <option key={mes} value={mes}>
            {formatarMesPorExtenso(mes)}
          </option>
        ))}
      </select>
    </header>
  );
}
