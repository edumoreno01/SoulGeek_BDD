const db = require('../db');

const getAvaliacoesUsuario = (id_usuario) => {
   return db.prepare('SELECT m.id_midia AS id, m.id_externo, m.tipo, m.origem_api, m.titulo, m.poster, a.nota, a.review FROM avaliacoes AS a INNER JOIN midias AS m ON a.id_midia = m.id_midia WHERE a.id_usuario = ?').all(id_usuario);
};


const getAvaliacoesMidia = (id_midia) => {
   return db.prepare('SELECT a.id_usuario, u.nome, a.nota, a.review FROM avaliacoes AS a INNER JOIN usuarios AS u ON a.id_usuario = u.id_usuario WHERE a.id_midia = ?').all(id_midia);
};

const getAvaliacao = (id_usuario, id_midia) => {
   return db.prepare('SELECT id_usuario, id_midia, nota, review FROM avaliacoes WHERE id_usuario = ? AND id_midia = ?').get(id_usuario, id_midia);

};

const createAvaliacao = (id_usuario, id_midia, nota, review) => {
    db.prepare('INSERT INTO avaliacoes (id_usuario, id_midia, nota, review) VALUES(?, ?, ?, ?)').run(id_usuario, id_midia, nota, review);
    return getAvaliacoesUsuario(id_usuario);
};

const updateAvaliacao = (id_usuario, id_midia, nota, review) => {
    db.prepare('UPDATE avaliacoes SET nota = ?, review = ? WHERE id_usuario = ? AND id_midia = ?').run(nota, review, id_usuario, id_midia);
    return getAvaliacoesUsuario(id_usuario);
};

const deleteAvaliacao = (id_usuario, id_midia) => {
    db.prepare('DELETE FROM avaliacoes WHERE id_usuario = ? AND id_midia = ?').run(id_usuario, id_midia);
    return getAvaliacoesUsuario(id_usuario);
};

module.exports = {
    getAvaliacoesUsuario,
    getAvaliacoesMidia,
    getAvaliacao,
    createAvaliacao,
    updateAvaliacao,
    deleteAvaliacao
}
