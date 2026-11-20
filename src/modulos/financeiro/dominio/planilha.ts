/**
 * PLANILHA (CSV) DOS LANÇAMENTOS DO MÊS
 * Gera o texto da planilha; quem baixa o arquivo é a tela.
 * Usa ";" e vírgula decimal para abrir certinho no Excel em português.
 */
import type { Lancamento } from './tipos';
import { ordenarPorDataDecrescente } from './calculos';

const MARCA_UTF8 = '﻿'; // faz o Excel entender acentos
const CABECALHO = 'Data;Tipo;Descricao;Valor (R$);Comprovante;Registrado por';

/** Coloca o texto entre aspas e dobra as aspas internas (padrão CSV). */
function entreAspas(texto: string | null | undefined): string {
  return `"${String(texto || '').replace(/"/g, '""')}"`;
}

function linhaDaPlanilha(lancamento: Lancamento): string {
  return [
    lancamento.data,
    lancamento.tipo === 'entrada' ? 'Entrada' : 'Saida',
    entreAspas(lancamento.descricao),
    Number(lancamento.valor).toFixed(2).replace('.', ','),
    lancamento.anexo_url ? `"${lancamento.anexo_url}"` : '',
    entreAspas(lancamento.criado_por_nome),
  ].join(';');
}

export function gerarPlanilhaCsv(lancamentosDoMes: Lancamento[]): string {
  const linhas = ordenarPorDataDecrescente(lancamentosDoMes).map(linhaDaPlanilha);
  return `${MARCA_UTF8}${CABECALHO}\n${linhas.map((linha) => `${linha}\n`).join('')}`;
}

export function nomeDoArquivoDaPlanilha(mes: string): string {
  return `financeiro_${mes}.csv`;
}
