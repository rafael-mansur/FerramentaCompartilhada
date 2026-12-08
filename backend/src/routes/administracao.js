import { Router } from 'express';
import { exigirAutenticacao, exigirAdministrador } from '../middlewares/autenticacao.js';
import { idValido } from '../utils/validacao.js';
import { listarUsuarios, consultarUsuario, moderarUsuario, listarDenunciasAdmin, decidirDenuncia } from '../services/administracao.js';

const routes = Router();
routes.use(exigirAutenticacao, exigirAdministrador);
routes.get('/usuarios', async (req, res) => res.json(await listarUsuarios(req.query)));
routes.get('/usuarios/:id', async (req, res) => res.json(await consultarUsuario(idValido(req.params.id))));
routes.post('/usuarios/:id/acao', async (req, res) => res.json(await moderarUsuario(req.usuario.id, idValido(req.params.id), req.body)));
routes.get('/denuncias', async (req, res) => res.json(await listarDenunciasAdmin(req.query)));
routes.post('/denuncias/:id/decisao', async (req, res) => res.json(await decidirDenuncia(req.usuario.id, idValido(req.params.id), req.body)));
export default routes;
