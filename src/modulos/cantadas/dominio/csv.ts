/** Planilha CSV do histórico de músicas. */
import type { RegistroDerivado } from './tipos';

function entreAspas(valor: unknown): string {
  return `"${String(valor ?? '').replace(/"/g, '""')}"`;
}

export function gerarCsvDasCantadas(derivados: RegistroDerivado[]): string {
  const linhas = ['data;dia;evento;musica;artista;cantor;tom;link'];
  for (const x of derivados) {
    const m = x.registro;
    linhas.push([x.data, x.dia, x.evento, m.m, x.artista, x.cantor || '', m.t || '', m.w || ''].map(entreAspas).join(';'));
  }
  return `﻿${linhas.join('\r\n')}`;
}

/** Verifica a data digitada no editor (dd/mm/aaaa, ou vazio). */
export function dataDoEditorEhValida(data: string): boolean {
  return !data || /^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(data);
}
