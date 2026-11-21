/**
 * EDIÇÕES DE CIFRA e LINKS DO YOUTUBE (leitura)
 * O ADM grava; todos leem. Vêm da nuvem (cantor_edits, cantor_links) com
 * cópia no aparelho. Nesta etapa só LEMOS (a edição do ADM vem depois).
 * Tempo real: mudanças de qualquer ADM refletem para todos.
 */
import { obterClienteSupabase } from '@/ponte/appAntigo';
import type { FonteDeEdicoes, FonteDeLinks, Vigia } from '../aplicacao/portas';
import type { EdicoesDoCantor } from '../dominio/edicoes';

const CHAVE_EDICOES = 'ibnm_cc_ed';
const CHAVE_LINKS = 'ibnm_cc_yt';

function lerLocal<T>(chave: string, padrao: T): T {
  try {
    return (JSON.parse(localStorage.getItem(chave) || 'null') as T) ?? padrao;
  } catch {
    return padrao;
  }
}

export const fonteDeEdicoes: FonteDeEdicoes = {
  async ler() {
    const local = lerLocal<EdicoesDoCantor>(CHAVE_EDICOES, {});
    try {
      const resposta = await obterClienteSupabase().from('cantor_edits').select('num,linhas');
      if (resposta.error) return local;
      const nuvem: EdicoesDoCantor = {};
      for (const linha of resposta.data || []) {
        const r = linha as { num: number; linhas: Record<string, string> };
        if (r.linhas && typeof r.linhas === 'object' && Object.keys(r.linhas).length) nuvem[Number(r.num)] = r.linhas;
      }
      try {
        localStorage.setItem(CHAVE_EDICOES, JSON.stringify(nuvem));
      } catch {
        /* ignora */
      }
      return nuvem;
    } catch {
      return local;
    }
  },
};

export const fonteDeLinks: FonteDeLinks = {
  async ler() {
    const local = lerLocal<Record<number, string>>(CHAVE_LINKS, {});
    try {
      const resposta = await obterClienteSupabase().from('cantor_links').select('num,url');
      if (resposta.error) return local;
      const links: Record<number, string> = { ...local };
      for (const linha of resposta.data || []) {
        const r = linha as { num: number; url: string };
        if (r.url) links[Number(r.num)] = String(r.url).trim();
      }
      try {
        localStorage.setItem(CHAVE_LINKS, JSON.stringify(links));
      } catch {
        /* ignora */
      }
      return links;
    } catch {
      return local;
    }
  },
};

let numeroDoCanal = 0;

export const vigiaDoCantor: Vigia = (aoMudar) => {
  const cliente = obterClienteSupabase();
  numeroDoCanal += 1;
  const canal = cliente
    .channel(`cantor-react-${numeroDoCanal}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'cantor_edits' }, aoMudar)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'cantor_links' }, aoMudar)
    .subscribe();
  return () => {
    cliente.removeChannel(canal);
  };
};
