/** MONTAGEM DO INÍCIO — encaixa as portas reais nos casos de uso. */
import { sessaoDoAppAntigo } from '@/compartilhado/infraestrutura/sessaoDoAppAntigo';
import { configuracaoCarregada, irParaPagina, obterEscalaDoApp } from '@/ponte/appAntigo';
import { pedirAbrirSetlist } from '@/modulos/setlist/apresentacao/TelaSetlist';
import { montarSetlist } from '@/modulos/setlist/montagem';
import { criarCasosDeUsoDoInicio, type CasosDeUsoDoInicio } from './aplicacao/casosDeUsoDoInicio';

export function montarInicio(): CasosDeUsoDoInicio {
  return criarCasosDeUsoDoInicio({
    sessao: sessaoDoAppAntigo,
    escala: { ler: obterEscalaDoApp },
    setlist: montarSetlist(),
    configuracaoCarregada,
    navegacao: {
      irPara(pagina) {
        // "Ver SETLIST completo" abre a lista, não um setlist lembrado.
        if (pagina === 'playlist') pedirAbrirSetlist(null);
        irParaPagina(pagina);
      },
      abrirSetlist(qual) {
        pedirAbrirSetlist(qual);
        irParaPagina('playlist');
      },
    },
  });
}
