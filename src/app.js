 const express = require('express');
 const app = express();
 const session = require('express-session');
 
 const path = require('path');
 app.use(express.static(path.join(__dirname, 'views')));

 // Definindo o motor de views
 app.set("view engine", "ejs");
 app.set("views", __dirname + "/views");
 
 // Configurando middlewares
 app.use(express.json());
 app.use(express.urlencoded({ extended: true }));
 
 const initialRoutes = require('./routes/initialRoute');
 const usuarioRoutes = require('./routes/usuarioRoute');
 const midiaRoutes = require('./routes/midiaRoute');
 const curtidosRoutes = require('./routes/curtidosRoute');
 const watchlistRoutes = require('./routes/watchlistRoutes');
 const avaliacoesRoutes = require('./routes/avaliacoesRoutes');
 app.use(session({
   secret: 'soulgeek-segredo',
   resave: false,
   saveUninitialized: false
}));
 app.use('/', initialRoutes);
 app.use('/usuarios', usuarioRoutes);
 app.use('/api/midias', midiaRoutes);
 app.use('/api/curtidos', curtidosRoutes);
 app.use('/api/watchlist', watchlistRoutes);
 app.use('/api/avaliacoes', avaliacoesRoutes);

 module.exports = app;
