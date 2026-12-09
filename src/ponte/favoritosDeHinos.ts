/**
 * PONTO DE ENCONTRO DOS HINOS FAVORITOS (Cantor, Harpa…)
 * ----------------------------------------------------------------
 * A tela "Favoritos" junta as músicas do cadastro com os hinos marcados com
 * ★ nos hinários. Cada hinário React se registra aqui ao iniciar, dizendo
 * como listar, desmarcar e abrir os seus favoritos. Assim a tela Favoritos
 * não precisa importar os módulos dos hinários (nem eles a ela).
 */

export interface HinoFavorito {
  numero: number;
  titulo: string;
  /** Texto pequeno abaixo do título (ex.: o ritmo). */
  detalhe?: string;
}

export interface FonteDeHinosFavoritos {
  /** Nome do hinário (ex.: 'Cantor Cristão'). */
  nome: string;
  listar(): Promise<HinoFavorito[]>;
  desmarcar(numero: number): Promise<void>;
  abrir(numero: number): void;
}

const fontes: FonteDeHinosFavoritos[] = [];

export function registrarFavoritosDeHinario(fonte: FonteDeHinosFavoritos): void {
  fontes.push(fonte);
}

export function fontesDeHinosFavoritos(): FonteDeHinosFavoritos[] {
  return [...fontes];
}
