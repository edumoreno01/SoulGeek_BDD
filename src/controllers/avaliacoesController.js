const avaliacoesModel = require('../models/avaliacoesModel');
const midiaModel = require('../models/midiaModel');

const adicionar = (req, res) => {
   const idUsuario = req.session.usuario.id;
   const nota = req.body.nota;

if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
   return res.status(400).json({ erro: 'A nota deve ser um número inteiro entre 1 e 5' });
}
let review = req.body.review;

if (review == null) {
   review = null;
} else {
   if (typeof review !== "string") {
      return res.status(400).json({ erro: 'Comentário inválido' });
   }

   review = review.trim();

   if (review === "") {
      review = null;
   }
}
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

   if (avaliacoesModel.getAvaliacao(idUsuario, idMidia)) {
   return res.status(400).json({ erro: 'Mídia já avaliada pelo usuário' });
}

const avaliacoes = avaliacoesModel.createAvaliacao(idUsuario, idMidia, nota, review);
res.status(201).json(avaliacoes);
};


const listar = (req, res) => {
   const idUsuario = req.session.usuario.id;
   const avaliacoes = avaliacoesModel.getAvaliacoesUsuario(idUsuario);
   res.status(200).json(avaliacoes);
};

const listarPorMidia = (req, res) => {
   const idMidia = Number(req.params.id);

   if (!Number.isInteger(idMidia) || idMidia <= 0) {
      return res.status(400).json({ erro: 'ID da mídia inválido' });
   }

   const midia = midiaModel.getMidiaId(idMidia);

   if (!midia) {
      return res.status(404).json({ erro: 'Mídia não encontrada' });
   }

   const avaliacoes = avaliacoesModel.getAvaliacoesMidia(idMidia);
   res.status(200).json(avaliacoes);
};

const listarPorMidiaExterna = (req, res) => {
   const tipo = req.params.tipo;
   const idExterno = req.params.id;

   if (tipo !== "filme" && tipo !== "serie") {
   return res.status(400).json({ erro: 'Tipo de mídia inválido' });
}

if (idExterno == null || idExterno.trim() === "") {
   return res.status(400).json({ erro: 'ID externo não informado' });
}

let origemApi = 'omdb';
if (tipo === 'serie') {
   origemApi = 'tvmaze';
}

const midia = midiaModel.getMidiaExterna(origemApi, tipo, idExterno);

if (!midia) {
   return res.status(200).json([]);
}

const avaliacoes = avaliacoesModel.getAvaliacoesMidia(midia.id);
res.status(200).json(avaliacoes);
};

const atualizar = (req, res) => {
   const idUsuario = req.session.usuario.id;
   const idMidia = Number(req.params.id);

   if (!Number.isInteger(idMidia) || idMidia <= 0) {
      return res.status(400).json({ erro: 'ID da mídia inválido' });
   }

      const nota = req.body.nota;

if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
   return res.status(400).json({ erro: 'A nota deve ser um número inteiro entre 1 e 5' });
}
let review = req.body.review;

if (review == null) {
   review = null;
} else {
   if (typeof review !== "string") {
      return res.status(400).json({ erro: 'Comentário inválido' });
   }

   review = review.trim();

   if (review === "") {
      review = null;
   }
}
   if (!avaliacoesModel.getAvaliacao(idUsuario, idMidia)) {
      return res.status(404).json({ erro: 'Avaliação não encontrada' });
   }

   const avaliacoes = avaliacoesModel.updateAvaliacao(idUsuario, idMidia, nota, review);
   res.status(200).json(avaliacoes);

};

   const remover = (req, res) => {
      const idUsuario = req.session.usuario.id;
      const idMidia = Number(req.params.id);

      if (!Number.isInteger(idMidia) || idMidia <= 0) {
        return res.status(400).json({ erro: 'ID da mídia inválido' });
      }
   
      if (!avaliacoesModel.getAvaliacao(idUsuario, idMidia)) {
         return res.status(404).json({ erro: 'Avaliação não encontrada' });
      }
      const avaliacoes = avaliacoesModel.deleteAvaliacao(idUsuario, idMidia);
      res.status(200).json(avaliacoes);
  };

  module.exports = {
   adicionar,
   listar,
   listarPorMidia,
   listarPorMidiaExterna,
   atualizar,
   remover
};