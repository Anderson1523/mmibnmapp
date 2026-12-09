/** Entrega os casos de uso da Música aos componentes. */
import { createContext, useContext, type ReactNode } from 'react';
import type { CasosDeUsoDaMusica } from '../aplicacao/casosDeUsoDaMusica';

const ContextoDaMusica = createContext<CasosDeUsoDaMusica | null>(null);

export function ProvedorDaMusica({ casosDeUso, children }: { casosDeUso: CasosDeUsoDaMusica; children: ReactNode }) {
  return <ContextoDaMusica.Provider value={casosDeUso}>{children}</ContextoDaMusica.Provider>;
}

export function usarMusica(): CasosDeUsoDaMusica {
  const casosDeUso = useContext(ContextoDaMusica);
  if (!casosDeUso) throw new Error('usarMusica precisa estar dentro de <ProvedorDaMusica>.');
  return casosDeUso;
}
