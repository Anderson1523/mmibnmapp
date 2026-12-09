/**
 * TELA DO SETLIST DO CULTO (leitor).
 * Alterna entre a RAIZ (lista de setlists) e o DETALHE (eventos de um setlist)
 * por estado do React — o app antigo não repassa o argumento da rota para a
 * tela React, então a navegação raiz↔detalhe fica aqui dentro.
 * O editor de setlist (ADM) continua no app antigo (chamado pela ponte).
 */
import { useEffect, useState } from 'react';
import { registrarJanelaAberta } from '@/compartilhado/apresentacao/botaoVoltar';
import type { CasosDeUsoDoSetlist } from '../aplicacao/casosDeUsoDoSetlist';
import { DetalheDoSetlist } from './componentes/DetalheDoSetlist';
import { RaizDosSetlists } from './componentes/RaizDosSetlists';
import './setlist.css';

/** Guarda qual setlist estava aberto (para o menu não zerar a navegação). */
const lembranca: { aberto: string | null } = { aberto: null };

/**
 * Pede que a tela do Setlist abra já num setlist ('atual', 'prox' ou uma chave
 * slx_/slq_). Usado por quem leva para cá (ex.: Início → "próxima semana").
 */
export function pedirAbrirSetlist(contexto: string | null): void {
  lembranca.aberto = contexto;
}

export function TelaSetlist({ casos }: { casos: CasosDeUsoDoSetlist }) {
  const [aberto, setAberto] = useState<string | null>(lembranca.aberto);

  // O "voltar" do celular, com um detalhe aberto, retorna à lista.
  useEffect(() => {
    if (aberto == null) return;
    return registrarJanelaAberta(() => voltar());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto]);

  function abrir(contexto: string) {
    lembranca.aberto = contexto;
    setAberto(contexto);
    window.scrollTo(0, 0);
  }
  function voltar() {
    lembranca.aberto = null;
    setAberto(null);
  }

  if (aberto == null) {
    return <RaizDosSetlists casos={casos} aoAbrir={abrir} />;
  }
  return <DetalheDoSetlist casos={casos} qual={aberto} aoVoltar={voltar} aoTrocarAba={abrir} />;
}
