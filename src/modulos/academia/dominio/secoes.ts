/** As seções fixas da Academia de Música. */
import type { Secao } from './tipos';

export const SECOES: Secao[] = [
  { id: 'tecnicas-vocais', nome: 'Técnicas vocais', icone: '🎤' },
  { id: 'bateria', nome: 'Bateria', icone: '🥁', grupo: 'Instrumentos' },
  { id: 'piano', nome: 'Piano', icone: '🎹', grupo: 'Instrumentos' },
  { id: 'guitarra', nome: 'Guitarra', icone: '🎸', grupo: 'Instrumentos' },
  { id: 'baixo', nome: 'Baixo', icone: '🎸', grupo: 'Instrumentos' },
  { id: 'violao', nome: 'Violão', icone: '🪕', grupo: 'Instrumentos' },
  { id: 'teoria-musical', nome: 'Teoria musical', icone: '🎼' },
];

const POR_ID = new Map(SECOES.map((secao) => [secao.id, secao]));

export function acharSecao(id: string): Secao | undefined {
  return POR_ID.get(id);
}
