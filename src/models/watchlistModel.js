const db = require('../db');

const getWatchlistUsuario = (id_usuario) => {
   return db.prepare('SELECT m.id_midia AS id, m.id_externo, m.tipo, m.origem_api, m.titulo, m.poster FROM watchlist AS w INNER JOIN midias AS m ON w.id_midia = m.id_midia WHERE w.id_usuario = ?').all(id_usuario);
};

const getWatchlist = (id_usuario, id_midia) => {
   return db.prepare('SELECT id_usuario, id_midia FROM watchlist WHERE id_usuario = ? AND id_midia = ?').get(id_usuario, id_midia);
};

const createWatchlist = (id_usuario, id_midia) => {
    db.prepare('INSERT INTO watchlist (id_usuario, id_midia) VALUES(?, ?)').run(id_usuario, id_midia);
    return getWatchlistUsuario(id_usuario);
};

const deleteWatchlist = (id_usuario, id_midia) => {
    db.prepare('DELETE FROM watchlist WHERE id_usuario = ? AND id_midia = ?').run(id_usuario, id_midia);
    return getWatchlistUsuario(id_usuario);
};

module.exports = {
    getWatchlistUsuario,
    getWatchlist,
    createWatchlist,
    deleteWatchlist
}