/** MONTAGEM DO MÓDULO — encaixa as implementações reais nos casos de uso. */
import { sessaoDoAppAntigo } from '@/compartilhado/infraestrutura/sessaoDoAppAntigo';
import { criarCasosDeUsoDaAcademia, type CasosDeUsoDaAcademia } from './aplicacao/casosDeUsoDaAcademia';
import type { PortasDaAcademia } from './aplicacao/portas';
import { envioAoDriveDoAppAntigo } from './infraestrutura/envioAoDriveDoAppAntigo';
import { repositorioDeMateriais } from './infraestrutura/supabase/repositorioDeMateriais';
import { vigiaDeMudancas } from './infraestrutura/supabase/vigiaDeMudancas';

export function criarPortasReais(): PortasDaAcademia {
  return {
    materiais: repositorioDeMateriais,
    drive: envioAoDriveDoAppAntigo,
    sessao: sessaoDoAppAntigo,
    vigiar: vigiaDeMudancas,
  };
}

export function montarAcademia(): CasosDeUsoDaAcademia {
  return criarCasosDeUsoDaAcademia(criarPortasReais());
}
