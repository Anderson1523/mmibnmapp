/**
 * ABERTURA DO LEITOR DO HCC
 * ----------------------------------------------------------------
 * O HCC é um único hinário, então basta uma memória (busca + hino aberto),
 * com o gancho para abrir um hino vindo de fora (ex.: um item do Setlist).
 * A tela usa para lembrar onde estava; o `index.tsx` usa para abrir de fora.
 */
import { criarAberturaDeTela } from '@/compartilhado/apresentacao/memoriaDeTela';

export const aberturaDoHcc = criarAberturaDeTela();
