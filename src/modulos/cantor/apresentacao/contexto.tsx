/** Entrega os casos de uso do Cantor aos componentes. */
import { createContext, useContext, type ReactNode } from 'react';
import type { CasosDeUsoDoCantor } from '../aplicacao/casosDeUsoDoCantor';

const ContextoDoCantor = createContext<CasosDeUsoDoCantor | null>(null);

export function ProvedorDoCantor({ casosDeUso, children }: { casosDeUso: CasosDeUsoDoCantor; children: ReactNode }) {
  return <ContextoDoCantor.Provider value={casosDeUso}>{children}</ContextoDoCantor.Provider>;
}

export function usarCantor(): CasosDeUsoDoCantor {
  const casosDeUso = useContext(ContextoDoCantor);
  if (!casosDeUso) throw new Error('usarCantor precisa estar dentro de <ProvedorDoCantor>.');
  return casosDeUso;
}
