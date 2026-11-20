/**
 * GANCHO (hook) QUE MANTÉM OS DADOS DO FINANCEIRO NA TELA
 * - busca lançamentos e doações ao abrir a tela;
 * - recarrega sozinho quando alguém muda algo no banco (tempo real);
 * - permite tirar uma doação da lista na hora (antes do banco responder).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Doacao, Lancamento } from '../../dominio/tipos';
import { usarFinanceiro } from '../contexto';

const ESPERA_PARA_RECARREGAR_MS = 250;

export function usarDadosDoFinanceiro() {
  const casos = usarFinanceiro();
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);
  const [doacoes, setDoacoes] = useState<Doacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const temporizador = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const buscarAgora = useCallback(async () => {
    try {
      const dados = await casos.carregarDados();
      setLancamentos(dados.lancamentos);
      setDoacoes(dados.doacoes);
    } catch (erro) {
      console.warn('[Financeiro] Não foi possível carregar:', erro);
    } finally {
      setCarregando(false);
    }
  }, [casos]);

  /** Junta vários avisos seguidos numa recarga só. */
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
  }, [casos, buscarAgora, recarregar]);

  const tirarDoacaoDaLista = useCallback((idDaDoacao: string) => {
    setDoacoes((atuais) => atuais.filter((doacao) => doacao.id !== idDaDoacao));
  }, []);

  return { lancamentos, doacoes, carregando, recarregar, tirarDoacaoDaLista };
}
