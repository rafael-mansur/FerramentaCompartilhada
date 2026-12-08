import { Router } from 'express';
import { exigirAutenticacao } from '../middlewares/autenticacao.js';
import { idValido } from '../utils/validacao.js';
import { avaliarReserva, denunciarUsuario, listarAvaliacoes, listarDenuncias } from '../services/reputacao.js';

const routes = Router();
routes.post('/reservas/:id/avaliacao-usuario', exigirAutenticacao, async (req, res) => res.status(201).json(await avaliarReserva(idValido(req.params.id), req.usuario.id, req.body)));
routes.post('/reservas/:id/avaliacao-anuncio', exigirAutenticacao, async (req, res) => res.status(201).json(await avaliarReserva(idValido(req.params.id), req.usuario.id, req.body, true)));
routes.post('/reservas/:id/denuncia', exigirAutenticacao, async (req, res) => res.status(201).json(await denunciarUsuario(idValido(req.params.id), req.usuario.id, req.body)));
routes.get('/usuarios/:id/avaliacoes', exigirAutenticacao, async (req, res) => res.json(await listarAvaliacoes(idValido(req.params.id), req.query, req.usuario.id)));
routes.get('/ferramentas/:id/avaliacoes', exigirAutenticacao, async (req, res) => res.json(await listarAvaliacoes(idValido(req.params.id), req.query, req.usuario.id, true)));
routes.get('/denuncias/minhas', exigirAutenticacao, async (req, res) => res.json(await listarDenuncias(req.usuario.id, req.query)));

export default routes;
