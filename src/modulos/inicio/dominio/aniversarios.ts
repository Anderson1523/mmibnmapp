/**
 * ANIVERSÁRIOS (regras puras)
 * Quem faz aniversário hoje (ou nos próximos dias). Quem nasceu em 29/02
 * comemora em 28/02 nos anos que não são bissextos.
 * Portado de avisos.js (mdDe/aniversariantes).
 */
import type { UsuarioDoApp } from '@/compartilhado/dominio/usuario';

export interface Aniversariante {
  usuario: UsuarioDoApp;
  /** 0 = hoje, 1 = amanhã… */
  emDias: number;
  data: Date;
}

const doisDigitos = (n: number) => String(n).padStart(2, '0');
const mesDia = (d: Date) => `${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`;

function ehBissexto(ano: number): boolean {
  return (ano % 4 === 0 && ano % 100 !== 0) || ano % 400 === 0;
}

/** "MM-DD" do aniversário neste ano (a partir de 'AAAA-MM-DD'). */
export function mesDiaDoAniversario(nascimento: string, ano: number): string {
  const md = String(nascimento || '').slice(5, 10);
  return md === '02-29' && !ehBissexto(ano) ? '02-28' : md;
}

/** Aniversariantes de hoje até `dias` à frente, do mais próximo ao mais longe. */
export function aniversariantes(usuarios: UsuarioDoApp[], dias: number, agora = new Date()): Aniversariante[] {
  const hoje = new Date(agora);
  hoje.setHours(0, 0, 0, 0);
  const lista: Aniversariante[] = [];
  usuarios.forEach((usuario) => {
    if (!usuario.nasc) return;
    for (let k = 0; k <= dias; k++) {
      const d = new Date(hoje);
      d.setDate(hoje.getDate() + k);
      const md = mesDiaDoAniversario(usuario.nasc, d.getFullYear());
      if (!/^\d\d-\d\d$/.test(md)) return;
      if (md === mesDia(d)) {
        lista.push({ usuario, emDias: k, data: d });
        return;
      }
    }
  });
  return lista.sort((a, b) => a.emDias - b.emDias);
}

/** Link do WhatsApp para dar parabéns (só para quem tem WhatsApp com DDD). */
export function linkDeParabens(usuario: UsuarioDoApp): string {
  const numero = String(usuario.tel || '').replace(/\D/g, '');
  if (!usuario.wpp || numero.length < 10) return '';
  const primeiroNome = (usuario.nome || '').split(' ')[0];
  const texto = `Feliz aniversário, ${primeiroNome}! 🎉 Que Deus te abençoe!`;
  return `https://wa.me/55${numero}?text=${encodeURIComponent(texto)}`;
}
