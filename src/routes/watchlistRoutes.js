const express = require('express');
const router = express.Router();
const autenticacao = require('../middlewares/autenticacao');
const watchlistController = require('../controllers/watchlistController');

router.post('/', autenticacao.exigirLogin, watchlistController.adicionar );
router.get('/', autenticacao.exigirLogin, watchlistController.listar );
router.delete('/:id', autenticacao.exigirLogin, watchlistController.remover );
module.exports = router;