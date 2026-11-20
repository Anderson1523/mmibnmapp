/**
 * CONFIGURAÇÃO DA DOAÇÃO — chave PIX, WhatsApp, nome, cidade e foto do QR.
 * Só aparece para quem cuida do financeiro. Fica fechada até tocar.
 */
import { useState } from 'react';
import { mostrarAviso } from '@/compartilhado/apresentacao/avisos';
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { Icone } from '@/compartilhado/apresentacao/componentes/Icone';
import type { ConfiguracaoDaDoacao as Configuracao } from '../../dominio/tipos';
import { usarFinanceiro } from '../contexto';

interface PropriedadesDaConfiguracao {
  configuracao: Configuracao;
  aoSalvar: (novaConfiguracao: Configuracao) => void;
}

export function ConfiguracaoDaDoacao({ configuracao, aoSalvar }: PropriedadesDaConfiguracao) {
  const casos = usarFinanceiro();
  const [pix, setPix] = useState(configuracao.pix);
  const [wpp, setWpp] = useState(configuracao.wpp);
  const [nome, setNome] = useState(configuracao.nome);
  const [cidade, setCidade] = useState(configuracao.cidade);
  const [fotoDoQr, setFotoDoQr] = useState<File | null>(null);

  /** Ao digitar/colar a chave, o nome do recebedor vira o nome do ADM. */
  function mudouPix(novoPix: string) {
    setPix(novoPix);
    const nomeDoAdm = casos.nomeDoUsuarioAtual();
    if (nomeDoAdm) setNome(nomeDoAdm);
  }

  async function salvar() {
    try {
      const nova = await casos.salvarConfiguracaoDaDoacao({ campos: { pix, wpp, nome, cidade }, atual: configuracao });
      setNome(nova.nome);
      aoSalvar(nova);
      mostrarAviso(nova.pix_copia ? 'Configuração salva ✓ — código copia-e-cola exato, sem alterações' : 'Configuração salva ✓');
    } catch (erro) {
      mostrarAviso(`Erro ao salvar: ${(erro as Error).message}`);
    }
  }

  async function enviarFotoDoQr() {
    try {
      if (fotoDoQr) mostrarAviso('Enviando foto do QR Code...');
      const resultado = await casos.trocarFotoDoQr({ arquivo: fotoDoQr, atual: configuracao });
      if (!resultado.ok) return mostrarAviso(resultado.mensagem);
      aoSalvar(resultado.valor);
      setFotoDoQr(null);
      mostrarAviso('QR Code atualizado ✓');
    } catch (erro) {
      mostrarAviso(`Erro ao enviar QR Code: ${(erro as Error).message}`);
    }
  }

  return (
    <details className="ui-cartao fin-config">
      <summary>
        <Icone nome="engrenagem" /> Configurar doação (PIX)
      </summary>

      <div className="ui-formulario">
        <p className="ui-campo__ajuda">
          Cole a <b>chave PIX</b> (e-mail, telefone, CPF ou aleatória) ou o código <b>copia e cola</b> inteiro do seu banco.
          Ele fica salvo exatamente como você colou. O nome do recebedor é preenchido com o seu nome de ADM.
        </p>
        <label className="ui-campo">
          <span className="ui-campo__rotulo">Chave PIX ou código copia e cola</span>
          <input id="fin-cfg-pix" className="ui-entrada" value={pix} onChange={(e) => mudouPix(e.target.value)} />
        </label>
        {configuracao.pix_copia && (
          <span className="fin-confirmado"><Icone nome="check" tamanho={16} /> Código copia e cola salvo sem alterações</span>
        )}
        <label className="ui-campo">
          <span className="ui-campo__rotulo">WhatsApp que recebe os comprovantes</span>
          <input id="fin-cfg-wpp" className="ui-entrada" inputMode="tel" placeholder="(85) 99999-0000" value={wpp} onChange={(e) => setWpp(e.target.value)} />
        </label>
        <label className="ui-campo">
          <span className="ui-campo__rotulo">Nome do recebedor</span>
          <input id="fin-cfg-nome" className="ui-entrada" value={nome} onChange={(e) => setNome(e.target.value)} />
        </label>
        <label className="ui-campo">
          <span className="ui-campo__rotulo">Cidade</span>
          <input id="fin-cfg-cidade" className="ui-entrada" placeholder="FORTALEZA" value={cidade} onChange={(e) => setCidade(e.target.value)} />
        </label>
        <Botao variante="marca" largo onClick={salvar}>Salvar configuração</Botao>
      </div>

      <div className="fin-config__secao">
        <span className="ui-campo__rotulo">Foto do QR Code</span>
        <p className="ui-campo__ajuda">A mesma imagem aparece para quem for doar. O valor não vai embutido.</p>
        {configuracao.qr_img && <img className="fin-config__qr" src={configuracao.qr_img} alt="QR Code salvo" />}
        <input id="fin-cfg-qr" className="ui-arquivo" type="file" accept="image/*" onChange={(e) => setFotoDoQr(e.target.files?.[0] ?? null)} />
        <Botao variante="secundario" icone="camera" onClick={enviarFotoDoQr}>
          {configuracao.qr_img ? 'Trocar foto do QR Code' : 'Enviar foto do QR Code'}
        </Botao>
      </div>
    </details>
  );
}
