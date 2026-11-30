const express = require('express');
const router = express.Router();

const initialController = require('../controllers/initialController');

// Definindo as rotas para as operações CRUD

// Página Inicial
router.get('/', initialController.paginaInicial);

// Outras Paginas
router.get('/filmes', (req, res) => {
    res.render('filme');
});

router.get('/series', (req, res) => {
    res.render('serie');
});

router.get('/perfil', (req, res) => {
    res.render('perfil');
});

router.get('/atores', (req, res) => {
    res.render('ator');
});

router.get('/sobre', (req, res) => {
    res.render('sobre');
});

router.get('/midias', (req, res) => {
    res.render('media');
});

router.get('/detalhes-filme', (req, res) => {
    res.render('mediaFilme');
});

module.exports = router;
