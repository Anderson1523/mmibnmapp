/**
 * MONTAGEM DO MÓDULO (a "raiz de composição")
 * ----------------------------------------------------------------
 * É o ÚNICO arquivo que conhece ao mesmo tempo os casos de uso e as
 * implementações reais (Supabase, app antigo). Ele encaixa uma coisa
 * na outra. Para trocar o banco, muda só aqui.
 */
import { sessaoDoAppAntigo } from '@/compartilhado/infraestrutura/sessaoDoAppAntigo';
import { criarCasosDeUsoDoFinanceiro, type CasosDeUsoDoFinanceiro } from './aplicacao/casosDeUsoDoFinanceiro';
import type { PortasDoFinanceiro } from './aplicacao/portas';
import { configuracaoNoAppAntigo } from './infraestrutura/configuracaoNoAppAntigo';
import { armazenamentoDeArquivos } from './infraestrutura/supabase/armazenamentoDeArquivos';
import { repositorioDeDoacoes } from './infraestrutura/supabase/repositorioDeDoacoes';
import { repositorioDeLancamentos } from './infraestrutura/supabase/repositorioDeLancamentos';
import { vigiaDeMudancas } from './infraestrutura/supabase/vigiaDeMudancas';

export function criarPortasReais(): PortasDoFinanceiro {
  return {
    lancamentos: repositorioDeLancamentos,
    doacoes: repositorioDeDoacoes,
    arquivos: armazenamentoDeArquivos,
    configuracao: configuracaoNoAppAntigo,
    sessao: sessaoDoAppAntigo,
    vigiar: vigiaDeMudancas,
  };
}

export function montarFinanceiro(): CasosDeUsoDoFinanceiro {
  return criarCasosDeUsoDoFinanceiro(criarPortasReais());
}
