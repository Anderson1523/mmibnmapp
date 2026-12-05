/**
 * PONTO DE ENCONTRO DOS LEITORES DE HINO EM REACT (Cantor, Harpa, HCC)
 * ----------------------------------------------------------------
 * Quem tem o id de um item do culto (cc:/hr:/hcc:) — por exemplo a lista do
 * Setlist — pede aqui para abrir o hino no leitor React certo, sem precisar
 * conhecer os módulos dos hinários. Cada hinário se registra ao iniciar.
 *
 * Fica na ponte porque é onde os módulos se encontram: nenhum deles importa
 * o outro.
 */
type AbridorDeHino = (numero: number) => void;

const abridoresPorPrefixo: Record<string, AbridorDeHino> = {};

/** Um hinário React se oferece para abrir hinos do seu prefixo (cc/hr/hcc). */
export function registrarLeitorDeHino(prefixoDoCulto: string, abrir: AbridorDeHino): void {
  abridoresPorPrefixo[prefixoDoCulto] = abrir;
}

/**
 * Abre o hino `numero` no leitor React do prefixo (cc/hr/hcc). Devolve `false`
 * quando não há leitor React para esse prefixo — aí o chamador cai no legado.
 */
export function abrirHinoNoLeitorReact(prefixoDoCulto: string, numero: number): boolean {
  const abrir = abridoresPorPrefixo[prefixoDoCulto];
  if (!abrir) return false;
  abrir(numero);
  return true;
}
