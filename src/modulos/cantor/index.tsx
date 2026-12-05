/**
 * MÓDULO CANTOR CRISTÃO (leitor) — ponto de entrada.
 *
 * O leitor em si é genérico (serve a qualquer hinário). Aqui montamos a
 * CONFIGURAÇÃO do Cantor Cristão e registramos a tela no lugar da lista
 * antiga. A Harpa usa o mesmo leitor com outra configuração (ver
 * `src/modulos/harpa`). O cantor.js antigo segue carregado por enquanto
 * (edição de cifra etc.), até a etapa de ADM.
 */
import { irParaPagina, obterHinos } from '@/ponte/appAntigo';
import { registrarTela } from '@/ponte/registrarTela';
import { registrarLeitorDeHino } from '@/ponte/leitorDeHinos';
import type { ConfiguracaoDoHinario } from './aplicacao/configuracaoDoHinario';
import type { Hino } from './dominio/tipos';
import { TelaCantor } from './apresentacao/TelaCantor';
import { aberturaDoHinario } from './apresentacao/aberturaDoHinario';
import { montarHinario } from './montagem';

export const CONFIG_CANTOR: ConfiguracaoDoHinario = {
  rota: 'cantor',
  prefixoDoCulto: 'cc',
  nomeNasEstatisticas: 'Cantor Cristão',
  tituloDaLista: '📖 Cantor Cristão',
  rodapeDaLista: 'Hinário Cantor Cristão · uso pessoal e cultos · integrado ao MM IBNM',
  lerHinos: () => obterHinos() as Hino[],
  caminhoDaPartitura: (hino) => `partituras/n${hino.n}.png`,
  chaveDePreferencias: 'ibnm_cc_prefs',
  favoritos: { chaveBase: 'ibnm_cc_favs_', tabela: 'cantor_favoritos' },
  edicoes: { chaveLocal: 'ibnm_cc_ed', tabela: 'cantor_edits' },
  links: { chaveLocal: 'ibnm_cc_yt', tabela: 'cantor_links' },
};

export function iniciarModuloCantor(): void {
  const casosDeUso = montarHinario(CONFIG_CANTOR);
  registrarTela(CONFIG_CANTOR.rota, () => <TelaCantor casosDeUso={casosDeUso} configuracao={CONFIG_CANTOR} />);
  // Abrir um hino do Cantor (ex.: um item do Setlist) no leitor React.
  registrarLeitorDeHino(CONFIG_CANTOR.prefixoDoCulto, (numero) => {
    aberturaDoHinario(CONFIG_CANTOR.rota).pedirAbrir(numero);
    irParaPagina(CONFIG_CANTOR.rota);
  });
}
