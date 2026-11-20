/** JANELA DE AVISO — um recado simples com o botão "Entendi". */
import type { ReactNode } from 'react';
import { Botao } from './Botao';
import { Janela } from './Janela';

export function JanelaDeAviso({ titulo, children, aoFechar }: { titulo: ReactNode; children: ReactNode; aoFechar: () => void }) {
  return (
    <Janela titulo={titulo} aoFechar={aoFechar} botoes={<Botao variante="principal" onClick={aoFechar}>Entendi</Botao>}>
      <p>{children}</p>
    </Janela>
  );
}
