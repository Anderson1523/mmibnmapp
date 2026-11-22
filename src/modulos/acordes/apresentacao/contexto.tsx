/**
 * CONTEXTO DOS ACORDES — dá acesso ao tocador e abre a janela de um acorde
 * (usado pelo painel e pelos acordes clicáveis da cifra).
 */
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import type { TocadorDeAcordes } from '../aplicacao/portas';
import { JanelaDoAcorde } from './JanelaDoAcorde';

interface ValorDoContexto {
  tocador: TocadorDeAcordes;
  abrirAcorde: (nome: string) => void;
}

const ContextoDosAcordes = createContext<ValorDoContexto | null>(null);

export function ProvedorDeAcordes({ tocador, children }: { tocador: TocadorDeAcordes; children: ReactNode }) {
  const [acordeAberto, setAcordeAberto] = useState<string | null>(null);
  const abrirAcorde = useCallback((nome: string) => setAcordeAberto(nome), []);

  return (
    <ContextoDosAcordes.Provider value={{ tocador, abrirAcorde }}>
      {children}
      {acordeAberto && <JanelaDoAcorde nome={acordeAberto} tocador={tocador} aoFechar={() => setAcordeAberto(null)} />}
    </ContextoDosAcordes.Provider>
  );
}

export function usarAcordes(): ValorDoContexto {
  const valor = useContext(ContextoDosAcordes);
  if (!valor) throw new Error('usarAcordes precisa estar dentro de <ProvedorDeAcordes>.');
  return valor;
}
