/**
 * JANELA DO RECIBO — aparece depois que o ADM confirma uma doação,
 * com o texto pronto para copiar ou mandar no WhatsApp do doador.
 */
import { mostrarAviso } from '@/compartilhado/apresentacao/avisos';
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { Janela } from '@/compartilhado/apresentacao/componentes/Janela';
import { copiarTexto } from '@/compartilhado/apresentacao/navegador';
import type { Doacao } from '../../dominio/tipos';
import { usarFinanceiro } from '../contexto';

export function JanelaDeRecibo({ doacao, aoFechar }: { doacao: Doacao; aoFechar: () => void }) {
  const { texto, linkDoWhatsapp } = usarFinanceiro().montarRecibo(doacao);

  return (
    <Janela
      titulo="Recibo da doação"
      aoFechar={aoFechar}
      botoes={
        <>
          <Botao
            variante="secundario"
            icone="copiar"
            onClick={() => {
              copiarTexto(texto);
              mostrarAviso('Recibo copiado.');
            }}
          >
            Copiar
          </Botao>
          <a className="ui-botao ui-botao--principal" target="_blank" rel="noopener" href={linkDoWhatsapp}>Enviar no WhatsApp</a>
        </>
      }
    >
      <pre className="fin-recibo">{texto}</pre>
    </Janela>
  );
}
