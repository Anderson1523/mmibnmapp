import { useEffect, useState } from 'react';
import type { CasosDeUsoDoHcc } from '../../aplicacao/casosDeUsoDoHcc';
import type { HinoHcc } from '../../dominio/tipos';

/** Carrega a lista de hinos do HCC (nuvem + cache) uma vez. */
export function usarDadosDoHcc(casos: CasosDeUsoDoHcc): { hinos: HinoHcc[]; carregando: boolean } {
  const [hinos, setHinos] = useState<HinoHcc[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let vivo = true;
    casos.carregarHinos().then((lista) => {
      if (!vivo) return;
      setHinos(lista);
      setCarregando(false);
    });
    return () => { vivo = false; };
  }, [casos]);

  return { hinos, carregando };
}
