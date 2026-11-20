/**
 * GANCHO QUE MANTÉM OS DADOS DO INVENTÁRIO NA TELA
 * - busca equipamentos (e o histórico, se for ADM) ao abrir;
 * - recarrega sozinho quando alguém muda algo no banco (tempo real).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Equipamento, MovimentacaoDoLog } from '../../dominio/tipos';
import { usarInventario } from '../contexto';

const ESPERA_PARA_RECARREGAR_MS = 250;

export function usarDadosDoInventario(podeCuidar: boolean) {
  const casos = usarInventario();
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>([]);
  const [log, setLog] = useState<MovimentacaoDoLog[]>([]);
  const [carregando, setCarregando] = useState(true);
  const temporizador = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const buscarAgora = useCallback(async () => {
    try {
      const [novosEquipamentos, novoLog] = await Promise.all([casos.buscarEquipamentos(), casos.buscarLog()]);
      setEquipamentos(novosEquipamentos);
      setLog(novoLog);
    } catch (erro) {
      console.warn('[Inventário] Não foi possível carregar:', erro);
    } finally {
      setCarregando(false);
    }
  }, [casos]);

  const recarregar = useCallback(() => {
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(buscarAgora, ESPERA_PARA_RECARREGAR_MS);
  }, [buscarAgora]);

  useEffect(() => {
    buscarAgora();
    const pararDeVigiar = casos.vigiarMudancas(recarregar);
    return () => {
      pararDeVigiar();
      clearTimeout(temporizador.current);
    };
    // podeCuidar entra para recarregar o histórico quando a permissão muda.
  }, [casos, buscarAgora, recarregar, podeCuidar]);

  return { equipamentos, log, carregando, recarregar };
}
