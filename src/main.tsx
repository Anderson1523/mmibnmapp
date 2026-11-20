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
