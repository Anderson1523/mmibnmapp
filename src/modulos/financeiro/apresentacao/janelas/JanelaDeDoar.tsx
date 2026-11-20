/**
 * JANELA DE DOAR
 * Passo 1: a pessoa digita o valor → o código PIX é copiado e o QR aparece.
 * Passo 2: "Já paguei" → a doação é registrada (pendente) e pede o comprovante.
 * Passo 3: aviso final.
 */
import { useState } from 'react';
import { mostrarAviso } from '@/compartilhado/apresentacao/avisos';
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { CampoDinheiro } from '@/compartilhado/apresentacao/componentes/CampoDinheiro';
import { Janela } from '@/compartilhado/apresentacao/componentes/Janela';
import { JanelaDeAviso } from '@/compartilhado/apresentacao/componentes/JanelaDeAviso';
import { copiarTexto } from '@/compartilhado/apresentacao/navegador';
import { formatarReais } from '@/compartilhado/dominio/formatacao';
import type { DoacaoIniciada } from '../../aplicacao/casos-de-uso/iniciarDoacao';
import { codigoParaDoar, enderecoDoQrCode } from '../../dominio/doacao';
import type { ConfiguracaoDaDoacao } from '../../dominio/tipos';
import { usarFinanceiro } from '../contexto';
import { JanelaDeAnexarComprovante } from './JanelaDeAnexarComprovante';

type Passo =
  | { nome: 'valor' }
  | { nome: 'comprovante'; valor: number; doacao: DoacaoIniciada }
  | { nome: 'concluido'; abriuWhatsapp: boolean };

interface PropriedadesDaJanelaDeDoar {
  configuracao: ConfiguracaoDaDoacao;
  aoFechar: () => void;
  aoRegistrar: () => void;
}

export function JanelaDeDoar({ configuracao, aoFechar, aoRegistrar }: PropriedadesDaJanelaDeDoar) {
  const casos = usarFinanceiro();
  const [passo, setPasso] = useState<Passo>({ nome: 'valor' });
  const [valor, setValor] = useState(0);
  const codigo = codigoParaDoar(configuracao);

  function mudouValor(novoValor: number) {
    setValor(novoValor);
    if (novoValor > 0 && codigo) copiarTexto(codigo);
  }

  function jaPaguei() {
    const doacao = casos.iniciarDoacao({ valor, configuracao });
    if (doacao) setPasso({ nome: 'comprovante', valor, doacao });
  }

  if (passo.nome === 'comprovante') {
    const temWhatsapp = !!passo.doacao.whatsapp;
    return (
      <JanelaDeAnexarComprovante
        titulo="Doação registrada"
        explicacao={
          <>
            <p>
              <b>{formatarReais(passo.valor)}</b> registrada no seu nome. Ela fica <b>pendente</b> até o ADM financeiro confirmar.
            </p>
            {temWhatsapp ? (
              <p className="ui-texto-suave">Depois de anexar, o WhatsApp do ministério abre com a mensagem pronta. É só enviar.</p>
            ) : (
              <p className="fin-aviso">O ADM ainda não cadastrou o WhatsApp. O comprovante fica guardado no app.</p>
            )}
          </>
        }
        idDaDoacao={passo.doacao.idDaDoacao}
        whatsapp={passo.doacao.whatsapp}
        textoDoBotao={temWhatsapp ? 'Anexar e enviar no WhatsApp' : 'Anexar comprovante'}
        textoDoCancelar="Agora não"
        aoFechar={() => {
          aoRegistrar();
          aoFechar();
        }}
        aoAnexar={(abriuWhatsapp) => {
          aoRegistrar();
          setPasso({ nome: 'concluido', abriuWhatsapp });
        }}
      />
    );
  }

  if (passo.nome === 'concluido') {
    return passo.abriuWhatsapp ? (
      <JanelaDeAviso titulo="WhatsApp aberto ✓" aoFechar={aoFechar}>
        A conversa com o ministério abriu com a mensagem. Anexe também a foto do comprovante por lá.
      </JanelaDeAviso>
    ) : (
      <JanelaDeAviso titulo="Comprovante guardado ✓" aoFechar={aoFechar}>
        Sem WhatsApp cadastrado, o comprovante ficou no app para o ADM financeiro.
      </JanelaDeAviso>
    );
  }

  const prontoParaPagar = valor > 0 && !!codigo;

  return (
    <Janela
      titulo="Doar para o Ministério"
      aoFechar={aoFechar}
      botoes={
        prontoParaPagar ? (
          <>
            <Botao
              variante="secundario"
              icone="copiar"
              onClick={() => {
                copiarTexto(codigo);
                mostrarAviso('Código copiado ✓');
              }}
            >
              Copiar código
            </Botao>
            <Botao variante="principal" icone="check" onClick={jaPaguei}>Já paguei</Botao>
          </>
        ) : (
          <Botao variante="secundario" onClick={aoFechar}>Fechar</Botao>
        )
      }
    >
      <label className="ui-campo">
        <span className="ui-campo__rotulo">Quanto você quer doar?</span>
        <CampoDinheiro id="fin-doar-valor" className="ui-entrada ui-entrada--grande" aoMudar={mudouValor} autoFocus />
      </label>
      {valor > 0 && !codigo && <p className="fin-aviso">Chave PIX inválida. Avise o ADM.</p>}
      {prontoParaPagar && (
        <div className="fin-pix">
          <img src={enderecoDoQrCode(configuracao)} alt="QR Code PIX" onError={(e) => (e.currentTarget.style.display = 'none')} />
          <span className="fin-confirmado">Código PIX copiado</span>
          <p className="ui-texto-suave">
            Abra o app do seu banco, cole o código (ou aponte a câmera para o QR) e digite <b>{formatarReais(valor)}</b>.
          </p>
          <div className="fin-pix__codigo">{codigo}</div>
        </div>
      )}
    </Janela>
  );
}
