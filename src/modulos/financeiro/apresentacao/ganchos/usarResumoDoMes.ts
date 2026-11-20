/**
 * GANCHO QUE BUSCA O RESUMO DO MÊS NO BANCO
 * Membros comuns não recebem as entradas uma a uma; o saldo deles vem
 * deste resumo, calculado pelo próprio banco.
 */
import { useEffect, useState } from 'react';
import type { ResumoDoMes } from '../../dominio/tipos';
import { usarFinanceiro } from '../contexto';

export function usarResumoDoMes(mes: string, ativo: boolean, versaoDosDados: unknown): ResumoDoMes | null {
  const casos = usarFinanceiro();
  const [resumo, setResumo] = useState<ResumoDoMes | null>(null);

  useEffect(() => {
    if (!ativo) return;
    let cancelado = false;
    casos.buscarResumoDoMes(mes).then((novoResumo) => {
      if (!cancelado) setResumo(novoResumo);
    });
    return () => {
      cancelado = true;
    };
  }, [casos, mes, ativo, versaoDosDados]);

  return resumo;
}
