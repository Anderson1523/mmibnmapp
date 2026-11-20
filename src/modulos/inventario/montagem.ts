/**
 * MONTAGEM DO MÓDULO (a "raiz de composição")
 * Único arquivo que conhece ao mesmo tempo os casos de uso e as
 * implementações reais (Supabase, app antigo).
 */
import { sessaoDoAppAntigo } from '@/compartilhado/infraestrutura/sessaoDoAppAntigo';
import { criarCasosDeUsoDoInventario, type CasosDeUsoDoInventario } from './aplicacao/casosDeUsoDoInventario';
import type { PortasDoInventario } from './aplicacao/portas';
import { listasNoAppAntigo } from './infraestrutura/listasNoAppAntigo';
import { armazenamentoDeFotos } from './infraestrutura/supabase/armazenamentoDeFotos';
import { repositorioDeEquipamentos } from './infraestrutura/supabase/repositorioDeEquipamentos';
import { repositorioDoLog } from './infraestrutura/supabase/repositorioDoLog';
import { vigiaDeMudancas } from './infraestrutura/supabase/vigiaDeMudancas';

export function criarPortasReais(): PortasDoInventario {
  return {
    equipamentos: repositorioDeEquipamentos,
    log: repositorioDoLog,
    fotos: armazenamentoDeFotos,
    listas: listasNoAppAntigo,
    sessao: sessaoDoAppAntigo,
    vigiar: vigiaDeMudancas,
  };
}

export function montarInventario(): CasosDeUsoDoInventario {
  return criarCasosDeUsoDoInventario(criarPortasReais());
}
