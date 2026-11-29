const express = require('express');
const router = express.Router();
const autenticacao = require('../middlewares/autenticacao');
const avaliacoesController = require('../controllers/avaliacoesController');

router.post('/', autenticacao.exigirLogin, avaliacoesController.adicionar );
router.get('/', autenticacao.exigirLogin, avaliacoesController.listar );
router.get('/midia/:id', avaliacoesController.listarPorMidia);
router.get('/externa/:tipo/:id', avaliacoesController.listarPorMidiaExterna);
router.put('/:id', autenticacao.exigirLogin, avaliacoesController.atualizar);
router.delete('/:id', autenticacao.exigirLogin, avaliacoesController.remover );
module.exports = router;