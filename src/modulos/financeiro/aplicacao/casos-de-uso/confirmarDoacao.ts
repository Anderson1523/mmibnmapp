/** CONFIRMAR DOAÇÃO — o dinheiro chegou: vira uma ENTRADA no saldo. */
import { montarEntradaDaDoacao } from '../../dominio/doacao';
import type { Doacao } from '../../dominio/tipos';
import type { PortasDoFinanceiro } from '../portas';

/** Devolve false se não houver ninguém logado. */
export async function confirmarDoacao(portas: Pick<PortasDoFinanceiro, 'doacoes' | 'sessao'>, doacao: Doacao): Promise<boolean> {
  const quemConfirmou = portas.sessao.usuarioAtual();
  if (!quemConfirmou) return false;
  await portas.doacoes.confirmar(doacao, montarEntradaDaDoacao(doacao, quemConfirmou), quemConfirmou);
  return true;
}
