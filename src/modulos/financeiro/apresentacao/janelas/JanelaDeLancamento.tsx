/**
 * JANELA DE LANÇAMENTO — criar uma saída ou editar um lançamento.
 * As regras (validação, pastas, tipo) estão no caso de uso salvarLancamento.
 */
import { useState } from 'react';
import { mostrarAviso } from '@/compartilhado/apresentacao/avisos';
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { CampoDinheiro } from '@/compartilhado/apresentacao/componentes/CampoDinheiro';
import { Janela } from '@/compartilhado/apresentacao/componentes/Janela';
import { dataDeHoje } from '@/compartilhado/dominio/formatacao';
import type { Lancamento } from '../../dominio/tipos';
import { usarFinanceiro } from '../contexto';

interface PropriedadesDaJanelaDeLancamento {
  /** Lançamento a editar; vazio = nova saída. */
  lancamento: Lancamento | null;
  aoFechar: () => void;
  aoSalvar: () => void;
}

function tituloDaJanela(lancamento: Lancamento | null): string {
  if (!lancamento) return 'Nova saída';
  return lancamento.tipo === 'entrada' ? 'Editar entrada' : 'Editar saída';
}

export function JanelaDeLancamento({ lancamento, aoFechar, aoSalvar }: PropriedadesDaJanelaDeLancamento) {
  const casos = usarFinanceiro();
  const [descricao, setDescricao] = useState(lancamento?.descricao ?? '');
  const [valor, setValor] = useState(lancamento ? Number(lancamento.valor) : 0);
  const [data, setData] = useState(lancamento ? String(lancamento.data) : dataDeHoje());
  const [comprovante, setComprovante] = useState<File | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    setSalvando(true);
    try {
      const resultado = await casos.salvarLancamento({ lancamentoAtual: lancamento, descricao, valor, data, comprovante });
      if (!resultado.ok) {
        mostrarAviso(resultado.mensagem);
        setSalvando(false);
        return;
      }
      mostrarAviso(resultado.valor === 'atualizado' ? 'Lançamento atualizado ✓' : 'Lançamento salvo ✓');
      aoSalvar();
      aoFechar();
    } catch (erro) {
      mostrarAviso(`Erro: ${(erro as Error).message}`);
      setSalvando(false);
    }
  }

  return (
    <Janela
      titulo={tituloDaJanela(lancamento)}
      aoFechar={aoFechar}
      travada
      botoes={
        <>
          <Botao variante="secundario" onClick={aoFechar}>Cancelar</Botao>
          <Botao variante="principal" onClick={salvar} disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar'}</Botao>
        </>
      }
    >
      <div className="ui-formulario">
        <label className="ui-campo">
          <span className="ui-campo__rotulo">O que foi?</span>
          <input
            id="fin-lanc-descricao"
            className="ui-entrada"
            placeholder="Ex.: cordas, manutenção, cabo, toner"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
          />
        </label>
        <label className="ui-campo">
          <span className="ui-campo__rotulo">Valor</span>
          <CampoDinheiro id="fin-lanc-valor" valorInicial={valor} aoMudar={setValor} />
        </label>
        <label className="ui-campo">
          <span className="ui-campo__rotulo">Data</span>
          <input id="fin-lanc-data" className="ui-entrada" type="date" value={data} onChange={(e) => setData(e.target.value)} />
        </label>
        <label className="ui-campo">
          <span className="ui-campo__rotulo">Comprovante (foto ou PDF, opcional)</span>
          <input
            id="fin-lanc-comprovante"
            className="ui-arquivo"
            type="file"
            accept="image/*,application/pdf"
            onChange={(e) => setComprovante(e.target.files?.[0] ?? null)}
          />
          <span className="ui-campo__ajuda">Uma cópia vai para o Google Drive do ministério.</span>
        </label>
      </div>
    </Janela>
  );
}
