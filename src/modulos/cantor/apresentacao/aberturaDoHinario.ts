/**
 * ABERTURA DO LEITOR POR HINÁRIO
 * ----------------------------------------------------------------
 * O leitor (TelaCantor) serve a vários hinários (Cantor, Harpa…). Cada um tem
 * a SUA memória — o que estava aberto e a busca — senão abrir um hino num
 * hinário vazaria para o outro. Guardamos uma `AberturaDeTela` por rota.
 *
 * A tela usa isto para lembrar onde estava; o `index.tsx` de cada hinário usa
 * para abrir um hino vindo de fora (ex.: um item do Setlist).
 */
import { criarAberturaDeTela, type AberturaDeTela } from '@/compartilhado/apresentacao/memoriaDeTela';

const porRota: Record<string, AberturaDeTela> = {};

export function aberturaDoHinario(rota: string): AberturaDeTela {
  return (porRota[rota] ??= criarAberturaDeTela());
}
