import { Router } from 'express';
import { exigirAutenticacao, limitarAcesso } from '../middlewares/autenticacao.js';
import { receberFotoPerfil } from '../middlewares/foto-perfil.js';
import { consultarPerfil, atualizarPerfil, alterarSenha, atualizarFoto } from '../services/perfil.js';

const routes = Router();
routes.use(exigirAutenticacao);
routes.get('/', async (req, res) => res.json(await consultarPerfil(req.usuario.id)));
routes.put('/', limitarAcesso, async (req, res) => res.json(await atualizarPerfil(req, res)));
routes.put('/senha', limitarAcesso, async (req, res) => res.json(await alterarSenha(req, res)));
routes.put('/foto', receberFotoPerfil, async (req, res) => res.json(await atualizarFoto(req.usuario.id, req.file)));
routes.delete('/foto', async (req, res) => res.json(await atualizarFoto(req.usuario.id, null, true)));

export default routes;
