/** Entrega os casos de uso do Perfil aos componentes. */
import { createContext, useContext, type ReactNode } from 'react';
import type { CasosDeUsoDoPerfil } from '../aplicacao/casosDeUsoDoPerfil';

const ContextoDoPerfil = createContext<CasosDeUsoDoPerfil | null>(null);

export function ProvedorDoPerfil({ casosDeUso, children }: { casosDeUso: CasosDeUsoDoPerfil; children: ReactNode }) {
  return <ContextoDoPerfil.Provider value={casosDeUso}>{children}</ContextoDoPerfil.Provider>;
}

export function usarPerfil(): CasosDeUsoDoPerfil {
  const casosDeUso = useContext(ContextoDoPerfil);
  if (!casosDeUso) throw new Error('usarPerfil precisa estar dentro de <ProvedorDoPerfil>.');
  return casosDeUso;
}
