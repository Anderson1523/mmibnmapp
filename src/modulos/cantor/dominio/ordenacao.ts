/** Ordena os hinos pelo número. */
import type { Hino } from './tipos';

export function ordenarHinos(hinos: Hino[]): Hino[] {
  return [...hinos].sort((a, b) => a.n - b.n);
}

export function acharHino(hinos: Hino[], numero: number): Hino | undefined {
  return hinos.find((hino) => hino.n === numero);
}

/** O hino anterior e o próximo na ordem (para a navegação). */
export function vizinhos(hinos: Hino[], numero: number): { anterior?: Hino; proximo?: Hino } {
  const i = hinos.findIndex((hino) => hino.n === numero);
  if (i < 0) return {};
  return { anterior: hinos[i - 1], proximo: hinos[i + 1] };
}
