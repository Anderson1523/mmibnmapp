/**
 * JANELA (modal) — a caixa que abre por cima da tela.
 * Usa o fundo escurecido do app antigo (.modal-bg) com o visual novo.
 *
 *   <Janela titulo="Doar" aoFechar={fechar} botoes={<Botao ...>Fechar</Botao>}>
 *     conteúdo...
 *   </Janela>
 */
import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { navegadorTrataEscComoVoltar, registrarJanelaAberta } from '../botaoVoltar';

interface PropriedadesDaJanela {
  titulo: ReactNode;
  aoFechar: () => void;
  children?: ReactNode;
  /** Botões do rodapé (Cancelar, Salvar...). */
  botoes?: ReactNode;
  /** Se true, tocar fora da janela NÃO fecha (evita perder o que foi digitado). */
  travada?: boolean;
}

export function Janela({ titulo, aoFechar, children, botoes, travada = false }: PropriedadesDaJanela) {
  // "Voltar" do celular fecha a janela (e não a tela inteira).
  useEffect(() => registrarJanelaAberta(aoFechar), [aoFechar]);

  // Tecla Esc: no Chrome/Edge ela já vira "voltar" (acima); nos outros, tratamos aqui.
  useEffect(() => {
    if (navegadorTrataEscComoVoltar()) return;
    function fecharComEsc(evento: KeyboardEvent) {
      if (evento.key === 'Escape') aoFechar();
    }
    document.addEventListener('keydown', fecharComEsc);
    return () => document.removeEventListener('keydown', fecharComEsc);
  }, [aoFechar]);

  function tocouNoFundo(evento: React.MouseEvent) {
    if (!travada && evento.target === evento.currentTarget) aoFechar();
  }

  return createPortal(
    <div className="modal-bg show" onClick={tocouNoFundo} role="dialog" aria-modal="true">
      <div className="modal ui-janela">
        <h3 className="ui-janela__titulo">{titulo}</h3>
        <div className="ui-janela__corpo">{children}</div>
        {botoes && <div className="ui-janela__botoes">{botoes}</div>}
      </div>
    </div>,
    document.body,
  );
}
