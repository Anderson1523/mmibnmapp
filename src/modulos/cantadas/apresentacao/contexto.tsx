/** Entrega os casos de uso do histórico aos componentes da tela. */
import { createContext, useContext, type ReactNode } from 'react';
import type { CasosDeUsoDasCantadas } from '../aplicacao/casosDeUsoDasCantadas';

const ContextoDasCantadas = createContext<CasosDeUsoDasCantadas | null>(null);

export function ProvedorDasCantadas({ casosDeUso, children }: { casosDeUso: CasosDeUsoDasCantadas; children: ReactNode }) {
  return <ContextoDasCantadas.Provider value={casosDeUso}>{children}</ContextoDasCantadas.Provider>;
}

export function usarCantadas(): CasosDeUsoDasCantadas {
  const casosDeUso = useContext(ContextoDasCantadas);
  if (!casosDeUso) throw new Error('usarCantadas precisa estar dentro de <ProvedorDasCantadas>.');
  return casosDeUso;
}
