/** Entrega os casos de uso do inventário aos componentes da tela. */
import { createContext, useContext, type ReactNode } from 'react';
import type { CasosDeUsoDoInventario } from '../aplicacao/casosDeUsoDoInventario';

const ContextoDoInventario = createContext<CasosDeUsoDoInventario | null>(null);

export function ProvedorDoInventario({ casosDeUso, children }: { casosDeUso: CasosDeUsoDoInventario; children: ReactNode }) {
  return <ContextoDoInventario.Provider value={casosDeUso}>{children}</ContextoDoInventario.Provider>;
}

export function usarInventario(): CasosDeUsoDoInventario {
  const casosDeUso = useContext(ContextoDoInventario);
  if (!casosDeUso) throw new Error('usarInventario precisa estar dentro de <ProvedorDoInventario>.');
  return casosDeUso;
}
