/**
 * REGRAS DOS ENSAIOS
 * Funções puras: criam e transformam a lista de ensaios sem alterar o
 * original (devolvem cópias), formatam tempo e data.
 */
import type { Ensaio } from './tipos';

/** Cria um id único (usa o do navegador quando existe). */
function novoId(): string {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  } catch {
    /* sem crypto: cai no tempo */
  }
  return `e${Date.now()}`;
}

/** Monta um ensaio novo (vazio) para o começo da lista. */
export function criarEnsaio(data: string, nome: string, agora: Date = new Date()): Ensaio {
  return { id: novoId(), data, nome: nome.trim(), presentes: [], musicas: [], criado: agora.toISOString() };
}

export function acharEnsaio(lista: Ensaio[], id: string): Ensaio | null {
  return lista.find((ensaio) => ensaio.id === id) ?? null;
}

/** Troca um ensaio da lista por uma versão modificada. */
function trocarEnsaio(lista: Ensaio[], id: string, mudar: (ensaio: Ensaio) => Ensaio): Ensaio[] {
  return lista.map((ensaio) => (ensaio.id === id ? mudar(ensaio) : ensaio));
}

export function adicionarEnsaio(lista: Ensaio[], ensaio: Ensaio): Ensaio[] {
  return [ensaio, ...lista];
}

export function removerEnsaio(lista: Ensaio[], id: string): Ensaio[] {
  return lista.filter((ensaio) => ensaio.id !== id);
}

/** Marca ou desmarca a presença de um membro. */
export function alternarPresenca(lista: Ensaio[], id: string, email: string): Ensaio[] {
  return trocarEnsaio(lista, id, (ensaio) => {
    const presente = ensaio.presentes.includes(email);
    return { ...ensaio, presentes: presente ? ensaio.presentes.filter((e) => e !== email) : [...ensaio.presentes, email] };
  });
}

export function adicionarMusica(lista: Ensaio[], id: string, nome: string): Ensaio[] {
  const limpo = nome.trim();
  if (!limpo) return lista;
  return trocarEnsaio(lista, id, (ensaio) => ({ ...ensaio, musicas: [...ensaio.musicas, { n: limpo, ms: 0 }] }));
}

export function removerMusica(lista: Ensaio[], id: string, indice: number): Ensaio[] {
  return trocarEnsaio(lista, id, (ensaio) => ({ ...ensaio, musicas: ensaio.musicas.filter((_, i) => i !== indice) }));
}

/** Soma um tempo (ms) ao cronômetro de uma música. */
export function somarTempo(lista: Ensaio[], id: string, indice: number, ms: number): Ensaio[] {
  return trocarEnsaio(lista, id, (ensaio) => ({
    ...ensaio,
    musicas: ensaio.musicas.map((musica, i) => (i === indice ? { ...musica, ms: (musica.ms || 0) + ms } : musica)),
  }));
}

/** Lista ordenada da mais recente para a mais antiga. */
export function ensaiosOrdenados(lista: Ensaio[]): Ensaio[] {
  return [...lista].sort((a, b) => String(b.data || '').localeCompare(String(a.data || '')));
}

/** "01:23:45" ou "23:45" (esconde a hora quando é zero). */
export function formatarCronometro(ms: number): string {
  const segundos = Math.floor(ms / 1000);
  const minutos = Math.floor(segundos / 60);
  const horas = Math.floor(minutos / 60);
  const doisDigitos = (n: number) => String(n).padStart(2, '0');
  return `${horas ? `${doisDigitos(horas)}:` : ''}${doisDigitos(minutos % 60)}:${doisDigitos(segundos % 60)}`;
}

/** "2026-11-20" → "20/11/2026". */
export function formatarDataDoEnsaio(iso: string | null | undefined): string {
  const partes = String(iso || '').split('-');
  return partes.length >= 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : '—';
}
