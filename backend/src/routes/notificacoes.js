import { Router } from 'express';
import { getPrisma } from '../lib/prisma.js';
import { exigirAutenticacao } from '../middlewares/autenticacao.js';
import { idValido } from '../utils/validacao.js';
import { listarNotificacoes, marcarLida } from '../services/notificacoes.js';

const routes = Router();
routes.use(exigirAutenticacao);
routes.get('/', async (req, res) => res.json(await listarNotificacoes(req.usuario.id, req.query)));
routes.get('/resumo', async (req, res) => res.json({ naoLidas: await getPrisma().notificacao.count({ where: { usuarioId: req.usuario.id, lidaEm: null } }) }));
routes.put('/lidas', async (req, res) => {
  await getPrisma().notificacao.updateMany({ where: { usuarioId: req.usuario.id, lidaEm: null }, data: { lidaEm: new Date() } });
  res.json({ mensagem: 'Notificações marcadas como lidas.' });
});
routes.put('/:id/lida', async (req, res) => res.json(await marcarLida(idValido(req.params.id), req.usuario.id)));
export default routes;
