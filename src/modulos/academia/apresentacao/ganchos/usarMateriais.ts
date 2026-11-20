/** Carrega os materiais e recarrega sozinho quando o ADM muda algo. */
import { useCallback, useEffect, useState } from 'react';
import type { Material } from '../../dominio/tipos';
import { usarAcademia } from '../contexto';

export function usarMateriais() {
  const casos = usarAcademia();
  const [materiais, setMateriais] = useState<Material[]>([]);
  const [carregando, setCarregando] = useState(true);

  const recarregar = useCallback(async () => {
    try {
      setMateriais(await casos.carregarMateriais());
    } catch (erro) {
      console.warn('[Academia] Não foi possível carregar:', erro);
    } finally {
      setCarregando(false);
    }
  }, [casos]);

  useEffect(() => {
    recarregar();
    const pararDeVigiar = casos.vigiarMudancas(recarregar);
    return pararDeVigiar;
  }, [casos, recarregar]);

  return { materiais, carregando, recarregar };
}
