/**
 * ESTATÍSTICAS do histórico de músicas.
 * Geral (total, do mês, top 10, últimos 6 meses) e de uma música específica.
 */
import { chaveDoMes, MESES, semAcento, tituloLimpo } from './texto';
import type { RegistroDerivado } from './tipos';

export interface EstatisticasGerais {
  total: number;
  nomeDoMesAtual: string;
  totalDoMes: number;
  /** As 10 mais cantadas no mês atual: [título, vezes]. */
  topDoMes: [string, number][];
  /** Últimos 6 meses: rótulo e quantidade. */
  porMes: { rotulo: string; quantidade: number }[];
}

export function estatisticasGerais(derivados: RegistroDerivado[], hoje: Date = new Date()): EstatisticasGerais {
  const chaveMesAtual = chaveDoMes(hoje);
  const doMes = derivados.filter((x) => x.mes === chaveMesAtual);

  const contagem: Record<string, number> = {};
  for (const item of doMes) {
    const chave = tituloLimpo(item.registro.m);
    contagem[chave] = (contagem[chave] || 0) + 1;
  }
  const topDoMes = Object.entries(contagem)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt'))
    .slice(0, 10) as [string, number][];

  const porMes = [];
  for (let atras = 5; atras >= 0; atras--) {
    const dia = new Date(hoje.getFullYear(), hoje.getMonth() - atras, 1);
    const chave = chaveDoMes(dia);
    porMes.push({
      rotulo: `${MESES[dia.getMonth()]}/${String(dia.getFullYear()).slice(2)}`,
      quantidade: derivados.filter((x) => x.mes === chave).length,
    });
  }

  return {
    total: derivados.length,
    nomeDoMesAtual: MESES[hoje.getMonth()],
    totalDoMes: doMes.length,
    topDoMes,
    porMes,
  };
}

export interface OcorrenciaDaMusica {
  data: string;
  cultoEvento: string;
  quando: Date | null;
}

export interface EstatisticasDaMusica {
  titulo: string;
  total: number;
  ultimaVez: string;
  ocorrencias: OcorrenciaDaMusica[];
}

/**
 * Estatísticas de UMA música: quantas vezes e quando foi cantada.
 * `hinario` (opcional) restringe pela origem (ex.: "Cantor Cristão").
 */
export function estatisticasDaMusica(derivados: RegistroDerivado[], nomeDaMusica: string, hinario?: string): EstatisticasDaMusica | null {
  const chave = semAcento(tituloLimpo(nomeDaMusica));
  const chaveHinario = hinario ? semAcento(hinario) : '';
  const todas = derivados.filter(
    (x) => semAcento(tituloLimpo(x.registro.m)) === chave && (!chaveHinario || semAcento(x.registro.a || '').includes(chaveHinario)),
  );
  if (!todas.length) return null;

  const ordenadas = todas.slice().sort((a, b) => (b.quando ? b.quando.getTime() : 0) - (a.quando ? a.quando.getTime() : 0) || b.indice - a.indice);
  const comData = ordenadas.find((x) => x.quando);

  return {
    titulo: tituloLimpo(nomeDaMusica),
    total: ordenadas.length,
    ultimaVez: comData ? comData.data : '—',
    ocorrencias: ordenadas.map((x) => ({
      data: x.data,
      cultoEvento: x.culto + (x.evento && x.evento !== 'Culto regular' ? ` · ${x.evento}` : ''),
      quando: x.quando,
    })),
  };
}
