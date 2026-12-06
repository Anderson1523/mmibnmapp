/**
 * REGRAS DO PERFIL — funções puras (sem tela, sem banco).
 * Portadas do app antigo (rotFuncao, máscara de telefone, formatação da data,
 * limites do tamanho da letra) para ficarem testáveis e reaproveitáveis.
 */
import { ESCALA_FONTE_MAX, ESCALA_FONTE_MIN } from './tipos';

/** Rótulo de uma função (só a "Mesa de som" ganha ícone). */
export function rotuloDaFuncao(nome: string): string {
  return nome === 'Mesa de som' ? '🎛️ Mesa de som' : nome;
}

/** Junta voz e instrumento numa lista de rótulos com emoji (p/ exibir). */
export function funcoesDoUsuario(vocal: string[] = [], instr: string[] = []): string[] {
  return [...vocal.map((v) => '🎤 ' + v), ...instr.map((i) => '🎸 ' + i)];
}

/** 'AAAA-MM-DD' → 'DD/MM/AAAA'; vazio vira travessão. */
export function formatarNascimento(nasc?: string): string {
  return nasc ? nasc.split('-').reverse().join('/') : '—';
}

/**
 * Formata o telefone enquanto a pessoa digita: '( 11 ) 99999-9999'.
 * Mesma regra do app antigo (maskTel): no máximo 11 dígitos.
 */
export function mascararTelefone(bruto: string): string {
  const v = bruto.replace(/\D/g, '').slice(0, 11);
  let o = '';
  if (v.length > 0) o = '( ' + v.slice(0, 2);
  if (v.length >= 2) o += ' ) ';
  if (v.length > 2) o += v.slice(2, 7);
  if (v.length > 7) o += '-' + v.slice(7, 11);
  return o;
}

/** Garante que o tamanho da letra fique entre o mínimo e o máximo. */
export function normalizarEscalaDaFonte(valor: number): number {
  if (!Number.isFinite(valor)) return ESCALA_FONTE_MIN;
  return Math.min(ESCALA_FONTE_MAX, Math.max(ESCALA_FONTE_MIN, Math.round(valor)));
}
