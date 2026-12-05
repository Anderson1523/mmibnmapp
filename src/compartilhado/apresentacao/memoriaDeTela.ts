/**
 * MEMÓRIA DE UMA TELA LISTA ↔ ITEM
 * ----------------------------------------------------------------
 * Telas que alternam entre uma LISTA (com busca) e um ITEM aberto — como os
 * leitores de hinário — guardam aqui, FORA do componente, o que estava aberto
 * e o texto da busca. Assim trocar de menu e voltar não zera a tela.
 *
 * Além disso, há um "gancho ao vivo": algo de fora da tela (por exemplo, o
 * clique num item do Setlist) pode pedir para abrir um item. Se a tela já
 * estiver montada, abre na hora; se ainda não, o pedido fica marcado e a tela
 * o encontra ao montar (no valor inicial do seu estado).
 */
export interface MemoriaDeTela {
  /** O texto digitado na busca da lista. */
  busca: string;
  /** O número do item aberto, ou null quando está na lista. */
  itemAberto: number | null;
}

export interface AberturaDeTela {
  /** O que guardar entre idas e vindas do menu (a tela lê e escreve aqui). */
  memoria: MemoriaDeTela;
  /**
   * Pede para abrir o item `numero` — de dentro ou de fora da tela. Marca em
   * `memoria.itemAberto` (para quando a tela montar) e, se já montada, abre já.
   */
  pedirAbrir(numero: number): void;
  /**
   * A tela, ao montar, informa COMO abrir um item. Devolve a função de
   * "desligar", para a tela chamar ao desmontar.
   */
  conectar(abrir: (numero: number) => void): () => void;
}

/** Cria uma memória independente (uma por tela / por hinário). */
export function criarAberturaDeTela(): AberturaDeTela {
  const memoria: MemoriaDeTela = { busca: '', itemAberto: null };
  let abrirAoVivo: ((numero: number) => void) | null = null;

  return {
    memoria,
    pedirAbrir(numero) {
      memoria.itemAberto = numero;
      abrirAoVivo?.(numero);
    },
    conectar(abrir) {
      abrirAoVivo = abrir;
      return () => {
        if (abrirAoVivo === abrir) abrirAoVivo = null;
      };
    },
  };
}
