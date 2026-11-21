/**
 * PONTO DE ENTRADA DO CÓDIGO NOVO (React)
 * ----------------------------------------------------------------
 * Roda depois que todo o app antigo (public/legado/*.js) já carregou.
 * Cada módulo migrado é "ligado" aqui, um por linha.
 */
import { iniciarModuloFinanceiro } from './modulos/financeiro';
import { iniciarModuloInventario } from './modulos/inventario';
import { iniciarModuloAcademia } from './modulos/academia';
import { iniciarModuloEnsaios } from './modulos/ensaios';
import { iniciarModuloCantadas } from './modulos/cantadas';

iniciarModuloFinanceiro();
iniciarModuloInventario();
iniciarModuloAcademia();
iniciarModuloEnsaios();
iniciarModuloCantadas();
// Cantor: o motor (dominio) ja esta pronto e provado. A TELA do leitor fica
// parada: a visao do hino e decorada por modulos legados (cifras.js diagramas,
// vozes.js, extras.js PDF) que injetam nos no DOM do React e quebram ao
// re-renderizar (transpor). Ligar so apos decidir a estrategia (ver docs).
