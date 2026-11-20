/**
 * JANELA PARA VER UM COMPROVANTE (foto ou PDF).
 * Comprovantes privados ganham um link temporário antes de abrir.
 */
import { useEffect, useState } from 'react';
import { mostrarAviso } from '@/compartilhado/apresentacao/avisos';
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { Janela } from '@/compartilhado/apresentacao/componentes/Janela';
import { enderecoDoVisualizadorDePdf, enderecoEhPdf, enderecoParaMostrarFoto } from '../../dominio/comprovantes';
import { usarFinanceiro } from '../contexto';

export function JanelaDeComprovante({ endereco, aoFechar }: { endereco: string; aoFechar: () => void }) {
  const casos = usarFinanceiro();
  const [enderecoPronto, setEnderecoPronto] = useState<string | null>(null);
  const [fotoFalhou, setFotoFalhou] = useState(false);

  useEffect(() => {
    let cancelado = false;
    casos
      .abrirComprovante(endereco)
      .then((pronto) => !cancelado && setEnderecoPronto(pronto))
      .catch((erro: Error) => {
        mostrarAviso(`Não consegui abrir o comprovante: ${erro.message}`);
        aoFechar();
      });
    return () => {
      cancelado = true;
    };
  }, [casos, endereco, aoFechar]);

  const botaoFechar = <Botao variante="secundario" onClick={aoFechar}>Fechar</Botao>;

  if (!enderecoPronto) {
    return (
      <Janela titulo="Comprovante" aoFechar={aoFechar} botoes={botaoFechar}>
        <p className="ui-vazio">Carregando…</p>
      </Janela>
    );
  }

  if (enderecoEhPdf(enderecoPronto)) {
    return (
      <Janela
        titulo="Comprovante (PDF)"
        aoFechar={aoFechar}
        botoes={
          <>
            {botaoFechar}
            <a className="ui-botao ui-botao--principal" href={enderecoPronto} target="_blank" rel="noopener">Abrir o PDF</a>
          </>
        }
      >
        <div className="fin-comprovante">
          <iframe src={enderecoDoVisualizadorDePdf(enderecoPronto)} title="Comprovante em PDF" />
        </div>
      </Janela>
    );
  }

  return (
    <Janela titulo="Comprovante" aoFechar={aoFechar} botoes={botaoFechar}>
      <div className="fin-comprovante">
        {fotoFalhou ? (
          <p className="fin-aviso">Não consegui carregar a foto. Se ela estiver no Drive, abra pelo Google Drive.</p>
        ) : (
          <img src={enderecoParaMostrarFoto(enderecoPronto)} alt="Comprovante" onError={() => setFotoFalhou(true)} />
        )}
      </div>
    </Janela>
  );
}
