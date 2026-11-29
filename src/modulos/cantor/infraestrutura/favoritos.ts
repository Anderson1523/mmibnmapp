/**
 * FAVORITOS (por usuário)
 * Guardados no aparelho (localStorage) e, quando o hinário tem tabela na
 * nuvem, também lá (para não sumirem ao trocar de celular). As chaves e a
 * tabela vêm da configuração do hinário.
 */
import { obterClienteSupabase, obterUsuarioAtual } from '@/ponte/appAntigo';
import type { ConfigDeFavoritos } from '../aplicacao/configuracaoDoHinario';
import type { RepositorioDeFavoritos } from '../aplicacao/portas';

export function criarFavoritos({ chaveBase, tabela }: ConfigDeFavoritos): RepositorioDeFavoritos {
  function chaveLocal(): string {
    const email = obterUsuarioAtual()?.email || 'anon';
    return `${chaveBase}${email}`;
  }

  function lerLocal(): Set<number> {
    try {
      return new Set<number>((JSON.parse(localStorage.getItem(chaveLocal()) || '[]') || []).map(Number));
    } catch {
      return new Set();
    }
  }

  function salvarLocal(favoritos: Set<number>): void {
    try {
      localStorage.setItem(chaveLocal(), JSON.stringify([...favoritos]));
    } catch {
      /* ignora */
    }
  }

  return {
    async ler() {
      const locais = lerLocal();
      const usuario = obterUsuarioAtual();
      if (!tabela || !usuario) return [...locais];
      try {
        const resposta = await obterClienteSupabase().from(tabela).select('num').eq('user_id', usuario.id);
        if (resposta.error) return [...locais];
        const naNuvem = new Set<number>((resposta.data || []).map((r) => Number((r as { num: number }).num)));
        // Sobe para a nuvem os que só existem no aparelho.
        const soLocais = [...locais].filter((n) => !naNuvem.has(n));
        if (soLocais.length) {
          await obterClienteSupabase().from(tabela).insert(soLocais.map((num) => ({ user_id: usuario.id, num })));
          soLocais.forEach((n) => naNuvem.add(n));
        }
        salvarLocal(naNuvem);
        return [...naNuvem];
      } catch {
        return [...locais];
      }
    },

    async definir(numeroDoHino, marcado) {
      const favoritos = lerLocal();
      if (marcado) favoritos.add(numeroDoHino);
      else favoritos.delete(numeroDoHino);
      salvarLocal(favoritos);

      const usuario = obterUsuarioAtual();
      if (!tabela || !usuario) return;
      try {
        const alvo = obterClienteSupabase().from(tabela);
        if (marcado) await alvo.upsert({ user_id: usuario.id, num: numeroDoHino });
        else await alvo.delete().eq('user_id', usuario.id).eq('num', numeroDoHino);
      } catch {
        /* sem internet: fica no aparelho */
      }
    },
  };
}
