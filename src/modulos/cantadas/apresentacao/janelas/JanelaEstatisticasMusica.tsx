/**
 * ESTATÍSTICAS DE UMA MÚSICA (modal)
 * Quantas vezes foi cantada, a última vez e cada ocasião.
 * Recebe os casos de uso direto (sem contexto), para a ponte com os
 * hinários antigos poder abrir este modal de fora do React.
 */
import { useMemo } from 'react';
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { Janela } from '@/compartilhado/apresentacao/componentes/Janela';
import type { CasosDeUsoDasCantadas } from '../../aplicacao/casosDeUsoDasCantadas';

interface Propriedades {
  casos: CasosDeUsoDasCantadas;
  nome: string;
  hinario?: string;
  aoFechar: () => void;
}

export function JanelaEstatisticasMusica({ casos, nome, hinario, aoFechar }: Propriedades) {
  const estatisticas = useMemo(() => casos.estatisticasDaMusica(nome, hinario), [casos, nome, hinario]);

  return (
    <Janela titulo={`📊 ${estatisticas?.titulo ?? nome}`} aoFechar={aoFechar} botoes={<Botao variante="secundario" onClick={aoFechar}>Fechar</Botao>}>
      {!estatisticas ? (
        <p className="ui-vazio">Sem histórico para esta música.</p>
      ) : (
        <>
          <div className="ct-est-sum">
            <div className="ct-est-c">
              <div className="ct-est-n">{estatisticas.total}</div>
              <div className="ct-est-l">vez(es) cantada{estatisticas.total > 1 ? 's' : ''}</div>
            </div>
            <div className="ct-est-c">
              <div className="ct-est-n" style={{ fontSize: 20 }}>{estatisticas.ultimaVez}</div>
              <div className="ct-est-l">última vez</div>
            </div>
          </div>
          <div className="ct-est-lista">
            {estatisticas.ocorrencias.map((ocorrencia, i) => (
              <div className="ct-oc" key={i}>
                <div className="ct-oc-h"><b>{ocorrencia.data}</b> · {ocorrencia.cultoEvento}</div>
                <div className="ct-oc-vz">
                  {ocorrencia.quando ? 'Sem escala correspondente para esta data.' : 'Data não identificada no histórico.'}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </Janela>
  );
}
