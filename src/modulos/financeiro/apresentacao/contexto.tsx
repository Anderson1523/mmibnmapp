/**
 * CONTEXTO DO FINANCEIRO
 * Entrega os casos de uso para qualquer componente da tela, sem
 * precisar passar de componente em componente.
 */
import { createContext, useContext, type ReactNode } from 'react';
import type { CasosDeUsoDoFinanceiro } from '../aplicacao/casosDeUsoDoFinanceiro';

const ContextoDoFinanceiro = createContext<CasosDeUsoDoFinanceiro | null>(null);

export function ProvedorDoFinanceiro({ casosDeUso, children }: { casosDeUso: CasosDeUsoDoFinanceiro; children: ReactNode }) {
  return <ContextoDoFinanceiro.Provider value={casosDeUso}>{children}</ContextoDoFinanceiro.Provider>;
}

export function usarFinanceiro(): CasosDeUsoDoFinanceiro {
  const casosDeUso = useContext(ContextoDoFinanceiro);
  if (!casosDeUso) throw new Error('usarFinanceiro precisa estar dentro de <ProvedorDoFinanceiro>.');
  return casosDeUso;
}
