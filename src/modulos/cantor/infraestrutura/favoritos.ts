/**
 * FAVORITOS DO CANTOR (por usuário)
 * Guardados no aparelho (localStorage) e na nuvem (tabela cantor_favoritos),
 * para não sumirem ao trocar de celular. Mesmas chaves do app antigo.
 */
import { obterUsuarioAtual } from '@/ponte/appAntigo';
import { obterClienteSupabase } from '@/ponte/appAntigo';
import type { RepositorioDeFavoritos } from '../aplicacao/portas';

function chaveLocal(): string {
  const email = obterUsuarioAtual()?.email || 'anon';
  return `ibnm_cc_favs_${email}`;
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

export const favoritosDoCantor: RepositorioDeFavoritos = {
  async ler() {
    const locais = lerLocal();
    const usuario = obterUsuarioAtual();
    if (!usuario) return [...locais];
    try {
      const resposta = await obterClienteSupabase().from('cantor_favoritos').select('num').eq('user_id', usuario.id);
      if (resposta.error) return [...locais];
      const naNuvem = new Set<number>((resposta.data || []).map((r) => Number((r as { num: number }).num)));
      // Sobe para a nuvem os que só existem no aparelho.
      const soLocais = [...locais].filter((n) => !naNuvem.has(n));
      if (soLocais.length) {
        await obterClienteSupabase().from('cantor_favoritos').insert(soLocais.map((num) => ({ user_id: usuario.id, num })));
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
    if (!usuario) return;
    try {
      const tabela = obterClienteSupabase().from('cantor_favoritos');
      if (marcado) await tabela.upsert({ user_id: usuario.id, num: numeroDoHino });
      else await tabela.delete().eq('user_id', usuario.id).eq('num', numeroDoHino);
    } catch {
      /* sem internet: fica no aparelho */
    }
  },
};
