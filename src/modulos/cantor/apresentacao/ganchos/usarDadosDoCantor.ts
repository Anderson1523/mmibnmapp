/**
 * Carrega os dados do Cantor: hinos, preferências, favoritos, edições e links.
 * Recarrega edições/links em tempo real quando o ADM muda algo.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { construirIndice } from '../../dominio/busca';
import { linhaParaMostrar, type EdicoesDoCantor } from '../../dominio/edicoes';
import type { PreferenciasDoCantor } from '../../dominio/preferencias';
import { usarCantor } from '../contexto';

export function usarDadosDoCantor() {
  const casos = usarCantor();
  const hinos = useMemo(() => casos.lerHinos(), [casos]);

  const [preferencias, setPreferencias] = useState<PreferenciasDoCantor>(() => casos.lerPreferencias());
  const [favoritos, setFavoritos] = useState<Set<number>>(new Set());
  const [edicoes, setEdicoes] = useState<EdicoesDoCantor>({});
  const [links, setLinks] = useState<Record<number, string>>({});

  const recarregarNuvem = useCallback(() => {
    casos.carregarEdicoes().then(setEdicoes).catch(() => {});
    casos.carregarLinks().then(setLinks).catch(() => {});
  }, [casos]);

  useEffect(() => {
    casos.carregarFavoritos().then((lista) => setFavoritos(new Set(lista))).catch(() => {});
    recarregarNuvem();
    const pararDeVigiar = casos.vigiar(recarregarNuvem);
    return pararDeVigiar;
  }, [casos, recarregarNuvem]);

  /** Índice de busca já com as edições do ADM aplicadas. */
  const indice = useMemo(
    () => construirIndice(hinos, (h, pi, li) => linhaParaMostrar(h, pi, li, edicoes)),
    [hinos, edicoes],
  );

  const salvarPreferencias = useCallback(
    (novas: PreferenciasDoCantor) => {
      setPreferencias(novas);
      casos.salvarPreferencias(novas);
    },
    [casos],
  );

  const alternarFavorito = useCallback(
    (numeroDoHino: number) => {
      setFavoritos((atuais) => {
        const novos = new Set(atuais);
        const marcado = !novos.has(numeroDoHino);
        if (marcado) novos.add(numeroDoHino);
        else novos.delete(numeroDoHino);
        casos.definirFavorito(numeroDoHino, marcado).catch(() => {});
        return novos;
      });
    },
    [casos],
  );

  return { hinos, indice, preferencias, salvarPreferencias, favoritos, alternarFavorito, edicoes, links };
}
