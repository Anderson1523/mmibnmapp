/** Entrega os casos de uso dos Ensaios aos componentes. */
import { createContext, useContext, type ReactNode } from 'react';
import type { CasosDeUsoDosEnsaios } from '../aplicacao/casosDeUsoDosEnsaios';

const ContextoDosEnsaios = createContext<CasosDeUsoDosEnsaios | null>(null);

export function ProvedorDosEnsaios({ casosDeUso, children }: { casosDeUso: CasosDeUsoDosEnsaios; children: ReactNode }) {
  return <ContextoDosEnsaios.Provider value={casosDeUso}>{children}</ContextoDosEnsaios.Provider>;
}

export function usarEnsaios(): CasosDeUsoDosEnsaios {
  const casosDeUso = useContext(ContextoDosEnsaios);
  if (!casosDeUso) throw new Error('usarEnsaios precisa estar dentro de <ProvedorDosEnsaios>.');
  return casosDeUso;
}
