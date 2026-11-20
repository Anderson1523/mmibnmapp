/** Entrega os casos de uso da Academia aos componentes da tela. */
import { createContext, useContext, type ReactNode } from 'react';
import type { CasosDeUsoDaAcademia } from '../aplicacao/casosDeUsoDaAcademia';

const ContextoDaAcademia = createContext<CasosDeUsoDaAcademia | null>(null);

export function ProvedorDaAcademia({ casosDeUso, children }: { casosDeUso: CasosDeUsoDaAcademia; children: ReactNode }) {
  return <ContextoDaAcademia.Provider value={casosDeUso}>{children}</ContextoDaAcademia.Provider>;
}

export function usarAcademia(): CasosDeUsoDaAcademia {
  const casosDeUso = useContext(ContextoDaAcademia);
  if (!casosDeUso) throw new Error('usarAcademia precisa estar dentro de <ProvedorDaAcademia>.');
  return casosDeUso;
}
