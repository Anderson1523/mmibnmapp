/** AÇÕES — o botão de doar (para todos) e os botões do ADM financeiro. */
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';

interface PropriedadesDasAcoes {
  podeCuidar: boolean;
  aoClicarDoar: () => void;
  aoClicarNovaSaida: () => void;
  aoClicarBaixarPlanilha: () => void;
}

export function AcoesDoFinanceiro({ podeCuidar, aoClicarDoar, aoClicarNovaSaida, aoClicarBaixarPlanilha }: PropriedadesDasAcoes) {
  return (
    <div className="fin-acoes">
      <Botao variante="principal" icone="presente" largo onClick={aoClicarDoar}>
        Fazer uma doação
      </Botao>
      {podeCuidar && (
        <>
          <Botao variante="marca" icone="menos" onClick={aoClicarNovaSaida}>Nova saída</Botao>
          <Botao variante="secundario" icone="baixar" onClick={aoClicarBaixarPlanilha}>Planilha</Botao>
        </>
      )}
    </div>
  );
}
