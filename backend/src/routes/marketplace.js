import { Router } from 'express';
import { exigirAutenticacao } from '../middlewares/autenticacao.js';
import { receberCapa } from '../middlewares/capa.js';
import * as controller from '../controllers/marketplace.js';

const routes = Router();
routes.use(exigirAutenticacao);
routes.get('/categorias', controller.categorias);
routes.get('/ferramentas', controller.listar);
routes.get('/ferramentas/minhas', controller.minhas);
routes.get('/ferramentas/:id', controller.detalhes);
routes.post('/ferramentas', receberCapa, controller.criar);
routes.put('/ferramentas/:id', receberCapa, controller.editar);
routes.patch('/ferramentas/:id/desativar', controller.desativar);
routes.post('/reservas', controller.solicitar);
routes.get('/reservas/minhas', controller.minhasReservas);
routes.get('/reservas/recebidas', controller.recebidas);
for (const acao of ['aprovar', 'recusar', 'cancelar', 'concluir']) {
  routes.patch(`/reservas/:id/${acao}`, controller.decidir(acao));
}

export default routes;
