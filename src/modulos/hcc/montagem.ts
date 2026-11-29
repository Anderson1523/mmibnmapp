/** Montagem do HCC: liga a infraestrutura (app antigo) aos casos de uso. */
import { criarCasosDeUsoDoHcc, type CasosDeUsoDoHcc } from './aplicacao/casosDeUsoDoHcc';
import { acoesDoAppAntigo, fonteDoAppAntigo } from './infraestrutura/fonteDoAppAntigo';

export function montarHcc(): CasosDeUsoDoHcc {
  return criarCasosDeUsoDoHcc(fonteDoAppAntigo, acoesDoAppAntigo);
}
