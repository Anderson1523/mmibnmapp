/** MONTAGEM DO SETLIST — encaixa a leitura e as ações reais nos casos de uso. */
import { criarCasosDeUsoDoSetlist, type CasosDeUsoDoSetlist } from './aplicacao/casosDeUsoDoSetlist';
import { acoesDoAppAntigo, leituraDoAppAntigo } from './infraestrutura/fonteDoAppAntigo';

export function montarSetlist(): CasosDeUsoDoSetlist {
  return criarCasosDeUsoDoSetlist(leituraDoAppAntigo, acoesDoAppAntigo);
}
