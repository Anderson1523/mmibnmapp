/** JANELA DE NOVO ENSAIO — escolhe a data e um nome opcional. */
import { useState } from 'react';
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { Janela } from '@/compartilhado/apresentacao/componentes/Janela';
import { dataDeHoje } from '@/compartilhado/dominio/formatacao';

export function JanelaDeNovoEnsaio({ aoFechar, aoCriar }: { aoFechar: () => void; aoCriar: (data: string, nome: string) => void }) {
  const [data, setData] = useState(dataDeHoje());
  const [nome, setNome] = useState('');

  return (
    <Janela
      titulo="🎼 Novo ensaio"
      aoFechar={aoFechar}
      travada
      botoes={
        <>
          <Botao variante="secundario" onClick={aoFechar}>Cancelar</Botao>
          <Botao variante="principal" onClick={() => aoCriar(data || dataDeHoje(), nome)}>Criar</Botao>
        </>
      }
    >
      <label className="ui-campo">
        <span className="ui-campo__rotulo">Data</span>
        <input className="ui-entrada" type="date" value={data} onChange={(e) => setData(e.target.value)} />
      </label>
      <label className="ui-campo">
        <span className="ui-campo__rotulo">Nome (opcional)</span>
        <input className="ui-entrada" placeholder="Ensaio dos louvores, secção de cordas…" value={nome} onChange={(e) => setNome(e.target.value)} />
      </label>
    </Janela>
  );
}
