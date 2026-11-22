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
import { iniciarModuloCantor } from './modulos/cantor';

iniciarModuloFinanceiro();
iniciarModuloInventario();
iniciarModuloAcademia();
iniciarModuloEnsaios();
iniciarModuloCantadas();
// Cantor em React: leitor (lista, hino, cifra, transpor, rolagem, letra,
// favoritos) + painel "Acordes desta musica" (violao/piano) e audio em React,
// pelo modulo compartilhado modulos/acordes. Os enfeites do extras.js que
// decoravam o hino sao suprimidos na subarvore .tela-react. Acoes de ADM
// (editar cifra, ao vivo, setlist, "Cifra em PDF") ficam para o passo de ADM.
iniciarModuloCantor();
