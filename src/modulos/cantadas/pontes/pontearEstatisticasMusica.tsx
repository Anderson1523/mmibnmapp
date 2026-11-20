/**
 * PONTE: o botão "Estatísticas" das telas antigas (Cantor, Harpa, HCC)
 * chama window.abrirEstatisticasMusica(nome, hinario). Aqui essa função
 * passa a abrir o modal React de estatísticas, montado por cima da tela.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import type { CasosDeUsoDasCantadas } from '../aplicacao/casosDeUsoDasCantadas';
import { JanelaEstatisticasMusica } from '../apresentacao/janelas/JanelaEstatisticasMusica';

export function instalarPonteDeEstatisticas(casos: CasosDeUsoDasCantadas): void {
  (window as unknown as { abrirEstatisticasMusica: (nome: string, hinario?: string) => void }).abrirEstatisticasMusica = (
    nome: string,
    hinario?: string,
  ) => {
    const caixa = document.createElement('div');
    document.body.appendChild(caixa);
    const raiz = createRoot(caixa);

    function fechar() {
      raiz.unmount();
      caixa.remove();
    }

    raiz.render(
      <StrictMode>
        <JanelaEstatisticasMusica casos={casos} nome={nome} hinario={hinario} aoFechar={fechar} />
      </StrictMode>,
    );
  };
}
