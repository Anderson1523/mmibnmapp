/**
 * MÓDULO HARPA CRISTÃ (leitor) — ponto de entrada.
 *
 * A Harpa é lida pelo MESMO leitor do Cantor Cristão (ver
 * `src/modulos/cantor`): só muda a configuração — dados (window.HARPA),
 * chaves de armazenamento (`ibnm_hr_*`), prefixo do tom do culto (`hr:`),
 * rota e textos. Favoritos e edições da Harpa ficam só no aparelho (o app
 * antigo não tem tabela na nuvem para elas); os links do YouTube vêm do
 * app antigo, que já os sincroniza.
 */
import { irParaPagina, obterHinosDaHarpa, obterLinksDaHarpa } from '@/ponte/appAntigo';
import { registrarTela } from '@/ponte/registrarTela';
import { registrarLeitorDeHino } from '@/ponte/leitorDeHinos';
import type { ConfiguracaoDoHinario } from '@/modulos/cantor/aplicacao/configuracaoDoHinario';
import type { Hino } from '@/modulos/cantor/dominio/tipos';
import { TelaCantor } from '@/modulos/cantor/apresentacao/TelaCantor';
import { aberturaDoHinario } from '@/modulos/cantor/apresentacao/aberturaDoHinario';
import { montarHinario } from '@/modulos/cantor/montagem';

export const CONFIG_HARPA: ConfiguracaoDoHinario = {
  rota: 'harpa',
  prefixoDoCulto: 'hr',
  nomeNasEstatisticas: 'Harpa',
  tituloDaLista: '♫ Harpa Cristã',
  rodapeDaLista: 'Harpa Cristã · uso pessoal e cultos · integrado ao MM IBNM',
  lerHinos: () => obterHinosDaHarpa() as Hino[],
  caminhoDaPartitura: (hino) => hino.partitura || `partituras_harpa/p${String(hino.n).padStart(3, '0')}.png`,
  chaveDePreferencias: 'ibnm_hr_prefs',
  favoritos: { chaveBase: 'ibnm_hr_favs_', tabela: null },
  edicoes: { chaveLocal: 'ibnm_hr_ed', tabela: null },
  links: { lerDoAppAntigo: () => obterLinksDaHarpa() },
};

export function iniciarModuloHarpa(): void {
  const casosDeUso = montarHinario(CONFIG_HARPA);
  registrarTela(CONFIG_HARPA.rota, () => <TelaCantor casosDeUso={casosDeUso} configuracao={CONFIG_HARPA} />);
  // Abrir um hino da Harpa (ex.: um item do Setlist) no leitor React.
  registrarLeitorDeHino(CONFIG_HARPA.prefixoDoCulto, (numero) => {
    aberturaDoHinario(CONFIG_HARPA.rota).pedirAbrir(numero);
    irParaPagina(CONFIG_HARPA.rota);
  });
}
