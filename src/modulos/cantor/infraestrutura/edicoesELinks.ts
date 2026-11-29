/**
 * EDIÇÕES DE CIFRA e LINKS DO YOUTUBE (leitura)
 * O ADM grava; todos leem. Conforme o hinário, vêm da nuvem (com cópia no
 * aparelho) ou só do aparelho / do app antigo. Nesta etapa só LEMOS (a
 * edição do ADM vem depois). Tempo real: mudanças refletem para todos.
 */
import { obterClienteSupabase } from '@/ponte/appAntigo';
import type { ConfigDeEdicoes, ConfigDeLinks, ConfiguracaoDoHinario } from '../aplicacao/configuracaoDoHinario';
import type { FonteDeEdicoes, FonteDeLinks, Vigia } from '../aplicacao/portas';
import type { EdicoesDoCantor } from '../dominio/edicoes';

function lerLocal<T>(chave: string, padrao: T): T {
  try {
    return (JSON.parse(localStorage.getItem(chave) || 'null') as T) ?? padrao;
  } catch {
    return padrao;
  }
}

export function criarFonteDeEdicoes({ chaveLocal, tabela }: ConfigDeEdicoes): FonteDeEdicoes {
  return {
    async ler() {
      const local = lerLocal<EdicoesDoCantor>(chaveLocal, {});
      if (!tabela) return local;
      try {
        const resposta = await obterClienteSupabase().from(tabela).select('num,linhas');
        if (resposta.error) return local;
        const nuvem: EdicoesDoCantor = {};
        for (const linha of resposta.data || []) {
          const r = linha as { num: number; linhas: Record<string, string> };
          if (r.linhas && typeof r.linhas === 'object' && Object.keys(r.linhas).length) nuvem[Number(r.num)] = r.linhas;
        }
        try {
          localStorage.setItem(chaveLocal, JSON.stringify(nuvem));
        } catch {
          /* ignora */
        }
        return nuvem;
      } catch {
        return local;
      }
    },
  };
}

export function criarFonteDeLinks(config: ConfigDeLinks): FonteDeLinks {
  return {
    async ler() {
      if (config.lerDoAppAntigo) {
        try {
          return config.lerDoAppAntigo();
        } catch {
          return {};
        }
      }
      const chaveLocal = config.chaveLocal || '';
      const local = lerLocal<Record<number, string>>(chaveLocal, {});
      if (!config.tabela) return local;
      try {
        const resposta = await obterClienteSupabase().from(config.tabela).select('num,url');
        if (resposta.error) return local;
        const links: Record<number, string> = { ...local };
        for (const linha of resposta.data || []) {
          const r = linha as { num: number; url: string };
          if (r.url) links[Number(r.num)] = String(r.url).trim();
        }
        try {
          if (chaveLocal) localStorage.setItem(chaveLocal, JSON.stringify(links));
        } catch {
          /* ignora */
        }
        return links;
      } catch {
        return local;
      }
    },
  };
}

let numeroDoCanal = 0;

/** Vigia as tabelas de nuvem do hinário; se não houver nenhuma, não faz nada. */
export function criarVigia(config: ConfiguracaoDoHinario): Vigia {
  const tabelas = [config.edicoes.tabela, config.links.tabela].filter((t): t is string => !!t);
  if (!tabelas.length) {
    return () => () => {};
  }
  return (aoMudar) => {
    const cliente = obterClienteSupabase();
    numeroDoCanal += 1;
    let canal = cliente.channel(`${config.rota}-react-${numeroDoCanal}`);
    for (const tabela of tabelas) {
      canal = canal.on('postgres_changes', { event: '*', schema: 'public', table: tabela }, aoMudar);
    }
    canal.subscribe();
    return () => {
      cliente.removeChannel(canal);
    };
  };
}
