/** SELO — etiqueta colorida que mostra uma situação (ex.: "pendente"). */
import type { ReactNode } from 'react';

export type TomDoSelo = 'positivo' | 'negativo' | 'pendente';

export function Selo({ tom, children }: { tom: TomDoSelo; children: ReactNode }) {
  return <span className={`ui-selo ui-selo--${tom}`}>{children}</span>;
}
