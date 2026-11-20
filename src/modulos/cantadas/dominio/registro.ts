/**
 * PROCESSAR E FILTRAR OS REGISTROS
 * Transforma os registros crus em registros "derivados" (com data entendida,
 * letra, culto…) e aplica busca, filtros e ordenação. Funções puras.
 */
import {
  artistaDe,
  chaveDoMes,
  cultoDe,
  diaDe,
  eventoDe,
  formatarData,
  letraInicial,
  lerData,
  semAcento,
  tituloLimpo,
} from './texto';
import type { FiltrosDasCantadas, RegistroCantado, RegistroDerivado } from './tipos';

export const FILTROS_VAZIOS: FiltrosDasCantadas = {
  busca: '', letra: '', artista: '', culto: '', evento: '', mes: '', ano: '', data: '', dia: '', tema: '', ordem: 'recentes',
};

/** Processa um registro cru. `temaDoTitulo` busca a coleção/tema (vem de fora). */
export function derivarRegistro(registro: RegistroCantado, indice: number, temaDoTitulo: (titulo: string) => string): RegistroDerivado {
  const quando = lerData(registro);
  return {
    registro,
    indice,
    quando,
    data: formatarData(quando),
    mes: chaveDoMes(quando),
    ano: quando ? String(quando.getFullYear()) : '',
    letra: letraInicial(registro),
    artista: artistaDe(registro),
    culto: cultoDe(registro),
    evento: eventoDe(registro),
    tema: temaDoTitulo(registro.m),
    cantor: String(registro.cantor || ''),
    dia: diaDe(registro),
    busca: semAcento([registro.m, registro.a, registro.e, registro.d, registro.di, registro.t, registro.cantor].join(' ')),
  };
}

export function derivarTodos(registros: RegistroCantado[], temaDoTitulo: (titulo: string) => string): RegistroDerivado[] {
  return registros.map((registro, indice) => derivarRegistro(registro, indice, temaDoTitulo));
}

/** Compara por data (mais recente primeiro); desempata pela posição original. */
function compararPorData(a: RegistroDerivado, b: RegistroDerivado): number {
  return ((b.quando ? b.quando.getTime() : 0) - (a.quando ? a.quando.getTime() : 0)) || (a.indice - b.indice);
}

/** Conta quantas vezes cada título aparece (para a ordem "mais cantadas"). */
function contarPorTitulo(derivados: RegistroDerivado[]): Record<string, number> {
  const contagem: Record<string, number> = {};
  for (const item of derivados) {
    const chave = semAcento(tituloLimpo(item.registro.m));
    contagem[chave] = (contagem[chave] || 0) + 1;
  }
  return contagem;
}

/** Aplica busca + filtros + ordenação. */
export function filtrar(derivados: RegistroDerivado[], filtros: FiltrosDasCantadas): RegistroDerivado[] {
  const termos = semAcento(filtros.busca).split(/\s+/).filter(Boolean);
  const resultado = derivados.filter(
    (x) =>
      (!filtros.letra || x.letra === filtros.letra) &&
      (!filtros.artista || x.artista === filtros.artista) &&
      (!filtros.culto || x.culto === filtros.culto) &&
      (!filtros.evento || x.evento === filtros.evento) &&
      (!filtros.mes || x.mes === filtros.mes) &&
      (!filtros.ano || x.ano === filtros.ano) &&
      (!filtros.data || x.data === filtros.data) &&
      (!filtros.dia || x.dia === filtros.dia) &&
      (!filtros.tema || x.tema === filtros.tema) &&
      termos.every((t) => x.busca.includes(t)),
  );

  if (filtros.ordem === 'recentes') return resultado.sort(compararPorData);
  if (filtros.ordem === 'antigas') return resultado.sort((a, b) => -compararPorData(a, b));
  if (filtros.ordem === 'az') return resultado.sort((a, b) => tituloLimpo(a.registro.m).localeCompare(tituloLimpo(b.registro.m), 'pt'));
  // "mais cantadas"
  const contagem = contarPorTitulo(derivados);
  const vezes = (item: RegistroDerivado) => contagem[semAcento(tituloLimpo(item.registro.m))] || 0;
  return resultado.sort((a, b) => vezes(b) - vezes(a) || tituloLimpo(a.registro.m).localeCompare(tituloLimpo(b.registro.m), 'pt'));
}

export type CampoDeFiltro = 'artista' | 'culto' | 'evento' | 'mes' | 'ano' | 'dia' | 'tema';

export interface OpcaoDeFiltro {
  valor: string;
  contagem: number;
}

/** Valores possíveis de um campo, com quantas vezes cada um aparece. */
export function opcoesDoCampo(derivados: RegistroDerivado[], campo: CampoDeFiltro, ordenar?: (a: string, b: string) => number): OpcaoDeFiltro[] {
  const contagem: Record<string, number> = {};
  for (const item of derivados) {
    const valor = item[campo];
    if (valor) contagem[valor] = (contagem[valor] || 0) + 1;
  }
  const chaves = Object.keys(contagem).sort(ordenar ?? ((a, b) => a.localeCompare(b, 'pt')));
  return chaves.map((valor) => ({ valor, contagem: contagem[valor] }));
}

/** Quantos filtros estão ativos (para mostrar o "Limpar"). */
export function filtrosAtivos(filtros: FiltrosDasCantadas): number {
  const campos: (keyof FiltrosDasCantadas)[] = ['letra', 'artista', 'culto', 'evento', 'mes', 'ano', 'data', 'dia', 'tema'];
  return campos.filter((campo) => filtros[campo]).length + (filtros.busca ? 1 : 0);
}
