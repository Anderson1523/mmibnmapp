/**
 * JANELA DE ANEXAR COMPROVANTE DA DOAÇÃO
 * Usada logo depois do "Já paguei" e também em "Minhas doações → Anexar".
 * Se houver WhatsApp do ministério, abre a conversa depois de anexar.
 */
import { useState, type ReactNode } from 'react';
import { mostrarAviso } from '@/compartilhado/apresentacao/avisos';
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { Janela } from '@/compartilhado/apresentacao/componentes/Janela';
import { abrirEmNovaAba } from '@/compartilhado/apresentacao/navegador';
import { montarLinkDoWhatsapp } from '../../dominio/doacao';
import { usarFinanceiro } from '../contexto';

interface PropriedadesDaJanelaDeAnexar {
  titulo: ReactNode;
  explicacao: ReactNode;
  /** Promessa com o id da doação (pode ainda estar sendo registrada). */
  idDaDoacao: Promise<string>;
  whatsapp?: { numero: string; mensagem: string };
  textoDoBotao: string;
  textoDoCancelar: string;
  aoFechar: () => void;
  /** Chamado depois de anexar; recebe se o WhatsApp foi aberto. */
  aoAnexar: (abriuWhatsapp: boolean) => void;
}

export function JanelaDeAnexarComprovante(props: PropriedadesDaJanelaDeAnexar) {
  const casos = usarFinanceiro();
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [falhou, setFalhou] = useState(false);

  async function anexar() {
    setEnviando(true);
    try {
      const resultado = await casos.anexarComprovanteDaDoacao({ idDaDoacao: props.idDaDoacao, arquivo });
      if (!resultado.ok) {
        mostrarAviso(resultado.mensagem);
        setEnviando(false);
        return;
      }
      mostrarAviso('Comprovante anexado ✓');
      if (props.whatsapp) abrirEmNovaAba(montarLinkDoWhatsapp(props.whatsapp.numero, props.whatsapp.mensagem));
      props.aoAnexar(!!props.whatsapp);
    } catch (erro) {
      mostrarAviso(`Erro no envio: ${(erro as Error).message}`);
      setEnviando(false);
      setFalhou(true);
    }
  }

  function textoDoBotao(): string {
    if (enviando) return 'Enviando comprovante…';
    if (falhou) return 'Tentar de novo';
    return props.textoDoBotao;
  }

  return (
    <Janela
      titulo={props.titulo}
      aoFechar={props.aoFechar}
      travada
      botoes={
        <>
          <Botao variante="secundario" onClick={props.aoFechar}>{props.textoDoCancelar}</Botao>
          <Botao variante="principal" icone="camera" onClick={anexar} disabled={enviando}>{textoDoBotao()}</Botao>
        </>
      }
    >
      {props.explicacao}
      <label className="ui-campo">
        <span className="ui-campo__rotulo">Foto ou PDF do comprovante <span className="req">*</span></span>
        <input
          id="fin-anexar-comprovante"
          className="ui-arquivo"
          type="file"
          accept="image/*,application/pdf"
          onChange={(e) => setArquivo(e.target.files?.[0] ?? null)}
        />
      </label>
    </Janela>
  );
}
