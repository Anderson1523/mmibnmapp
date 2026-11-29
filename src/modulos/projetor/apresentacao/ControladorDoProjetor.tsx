/**
 * Liga o estado externo do projetor à árvore React: mostra o overlay quando
 * há uma projeção aberta, e nada quando não há.
 */
import { useSyncExternalStore } from 'react';
import { assinar, fecharProjecao, lerSlides } from './estado';
import { Projetor } from './Projetor';

export function ControladorDoProjetor() {
  const slides = useSyncExternalStore(assinar, lerSlides, lerSlides);
  if (!slides) return null;
  return <Projetor slides={slides} aoFechar={fecharProjecao} />;
}
