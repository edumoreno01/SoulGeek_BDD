const watchlistModel = require('../models/watchlistModel');
const midiaModel = require('../models/midiaModel');

// POST /watchlist - Adicionar uma mídia à Watchlist
const adicionar = (req, res) => {
   const idUsuario = req.session.usuario.id;
   let idMidia;
   if (req.body.id_midia != null && req.body.id_midia != "") {
      // mídia que já está no banco (ex: filme cadastrado pelo admin)
      const midia = midiaModel.getMidiaId(req.body.id_midia);
      if (!midia) {
         return res.status(404).json({ erro: 'Mídia não encontrada' });
      }
      idMidia = midia.id;
   } else {
      // mídia que vem de API: precisa dos dados para achar ou criar
      if (req.body.tipo == null || req.body.tipo == "") {
         return res.status(400).json({ erro: 'Tipo não informado' });
      }
      if (req.body.tipo !== "filme" && req.body.tipo !== "serie") {
         return res.status(400).json({ erro: 'Tipo válido não informado' });
      }
      if (req.body.id_externo == null || req.body.id_externo == "") {
         return res.status(400).json({ erro: 'id da mídia não informado' });
      }
      if (req.body.titulo == null || req.body.titulo == "") {
         return res.status(400).json({ erro: 'Título não informado' });
      }
      let poster = req.body.poster;
      if (poster == null) {
          poster = "https://via.placeholder.com/210x295?text=Sem+Imagem";
        } 
      let origemApi = 'omdb';
      if (req.body.tipo === 'serie') {
         origemApi = 'tvmaze';
      }
      idMidia = midiaModel.acharOuCriarMidia({
         origem_api: origemApi,
         tipo: req.body.tipo,
         id_externo: req.body.id_externo,
         titulo: req.body.titulo,
         poster: poster
      });
   }

   if (watchlistModel.getWatchlist(idUsuario, idMidia)) {
      return res.status(400).json({ erro: 'Mídia já adicionada à Watchlist' });
   }
   const watchlist = watchlistModel.createWatchlist(idUsuario, idMidia);
   res.status(201).json(watchlist);
};

const listar = (req, res) => {
   const idUsuario = req.session.usuario.id;
   const watchlist = watchlistModel.getWatchlistUsuario(idUsuario);
   res.status(200).json(watchlist); 
}

const remover = (req, res) => {
   const idUsuario = req.session.usuario.id;
   const idMidia = parseInt(req.params.id);

   if (!watchlistModel.getWatchlist(idUsuario, idMidia)) {
      return res.status(404).json({ erro: 'Mídia não encontrada na Watchlist' });
   }
   const watchlist = watchlistModel.deleteWatchlist(idUsuario, idMidia);
   res.status(200).json(watchlist);
};
module.exports = {
   adicionar,
   listar,
   remover
};