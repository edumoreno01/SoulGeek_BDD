const idLocal = new URLSearchParams(location.search).get("id");
let midiaLocal = null;
const serieSelecionada = localStorage.getItem("serieSelecionada");
let serieAtual;
let curtidaAtual = null;
let watchlistAtual = null;
let avaliacaoAtual = null;
const btnLike = document.getElementById("btnLike");
const btnWatchlist = document.getElementById("btnWatchlist");
const notaUsuario = document.getElementById("notaUsuario");
const estrelasNota = document.getElementById("estrelasNota");
const reviewUsuario = document.getElementById("reviewUsuario");
const btnSalvarNota = document.getElementById("btnSalvarNota");
const btnExcluirAvaliacao = document.getElementById("btnExcluirAvaliacao");

async function buscarSerie() {
  const resposta = await fetch(
    `https://api.tvmaze.com/shows/${serieSelecionada}`,
  );
  const serie = await resposta.json();
  serieAtual = serie;

  const titulo = document.getElementById("titulo");
  titulo.innerText = serie.name;

  const imagem = document.getElementById("imagem");
  if (serie.image == null) {
    imagem.src = "https://via.placeholder.com/210x295?text=Sem+Imagem";
  } else {
    imagem.src = serie.image.original;
  }
  const descricao = document.getElementById("descricao");
  if (serie.summary == null) {
    descricao.innerText = "Sem descrição disponível.";
  } else {
    descricao.innerHTML = serie.summary;
  }

  const genero = document.getElementById("generos");
  genero.innerHTML = serie.genres;
  atualizarBotaoLike();
  atualizarBotaoWatchlist();
  atualizarAvaliacao();
  carregarAvaliacoesPublicas();
}

async function buscarLocal() {
  const resposta = await fetch("/api/midias/" + idLocal);
  if (!resposta.ok) {
    document.getElementById("titulo").innerText = "Série não encontrada";
    return;
  }
  midiaLocal = await resposta.json();

  document.getElementById("titulo").innerText = midiaLocal.titulo;
  if (midiaLocal.poster) {
    document.getElementById("imagem").src = midiaLocal.poster;
  } else {
    document.getElementById("imagem").src = "https://via.placeholder.com/210x295?text=Sem+Imagem";
  }
  if (midiaLocal.sinopse) {
    document.getElementById("descricao").innerText = midiaLocal.sinopse;
  } else {
    document.getElementById("descricao").innerText = "Sem descrição disponível.";
  }
  document.getElementById("generos").innerText = midiaLocal.genero || "";

  atualizarBotaoLike();
  atualizarBotaoWatchlist();
  atualizarAvaliacao();
  carregarAvaliacoesPublicas();
}

async function atualizarBotaoLike() {
  const resposta = await fetch("/api/curtidos");

  if (resposta.status === 401) {
    document.getElementById("interacoesUsuario").style.display = "none";
    return;
  }

  const lista = await resposta.json();
  curtidaAtual = null;
  for (let i = 0; i < lista.length; i++) {
    if (midiaLocal) {
      if (lista[i].id === midiaLocal.id) {
        curtidaAtual = lista[i];
      }
    } else if (lista[i].id_externo === String(serieAtual.id) && lista[i].tipo === "serie") {
      curtidaAtual = lista[i];
    }
  }

  if (curtidaAtual) {
    btnLike.classList.remove("btn-danger");
    btnLike.classList.add("btn-success");
    btnLike.innerHTML = '<i class="bi bi-heart-fill"></i> Curtido';
  } else {
    btnLike.classList.remove("btn-success");
    btnLike.classList.add("btn-danger");
    btnLike.innerHTML = '<i class="bi bi-heart-fill"></i> Curtir';
  }
}

btnLike.addEventListener("click", async () => {
  let resposta;

  if (curtidaAtual) {
    resposta = await fetch(`/api/curtidos/${curtidaAtual.id}`, {
      method: "DELETE",
    });
  } else {
    let corpo;
    if (midiaLocal) {
      corpo = { id_midia: midiaLocal.id };
    } else {
      let poster = null;
      if (serieAtual.image != null) {
        poster = serieAtual.image.original;
      }
      corpo = {
        tipo: "serie",
        id_externo: serieAtual.id,
        titulo: serieAtual.name,
        poster: poster,
      };
    }

    resposta = await fetch("/api/curtidos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    });
  }

  if (resposta.ok) {
    atualizarBotaoLike();
  } else {
    const dados = await resposta.json();
    alert(dados.erro);
  }
});

// WATCHLIST
async function atualizarBotaoWatchlist() {
  const resposta = await fetch("/api/watchlist");

  if (resposta.status === 401) {
    document.getElementById("interacoesUsuario").style.display = "none";
    return;
  }

  const lista = await resposta.json();
  watchlistAtual = null;
  for (let i = 0; i < lista.length; i++) {
    if (midiaLocal) {
      if (lista[i].id === midiaLocal.id) {
        watchlistAtual = lista[i];
      }
    } else if (lista[i].id_externo === String(serieAtual.id) && lista[i].tipo === "serie") {
      watchlistAtual = lista[i];
    }
  }

  if (watchlistAtual) {
    btnWatchlist.classList.remove("btn-warning");
    btnWatchlist.classList.add("btn-success");
    btnWatchlist.innerHTML = '<i class="bi bi-bookmark-fill"></i> Na Watchlist';
  } else {
    btnWatchlist.classList.remove("btn-success");
    btnWatchlist.classList.add("btn-warning");
    btnWatchlist.innerHTML = '<i class="bi bi-bookmark-fill"></i> Watchlist';
  }
}

btnWatchlist.addEventListener("click", async () => {
  let resposta;

  if (watchlistAtual) {
    resposta = await fetch(`/api/watchlist/${watchlistAtual.id}`, {
      method: "DELETE",
    });
  } else {
    let corpo;
    if (midiaLocal) {
      corpo = { id_midia: midiaLocal.id };
    } else {
      let poster = null;
      if (serieAtual.image != null) {
        poster = serieAtual.image.original;
      }
      corpo = {
        tipo: "serie",
        id_externo: serieAtual.id,
        titulo: serieAtual.name,
        poster: poster,
      };
    }

    resposta = await fetch("/api/watchlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    });
  }

  if (resposta.ok) {
    atualizarBotaoWatchlist();
  } else {
    const dados = await resposta.json();
    alert(dados.erro);
  }
});

// AVALIAÇÃO
function atualizarEstrelas(nota) {
  estrelasNota.textContent = "★".repeat(nota) + "☆".repeat(5 - nota);
}

notaUsuario.addEventListener("change", () => {
  const nota = parseInt(notaUsuario.value);
  atualizarEstrelas(nota);
});

async function atualizarAvaliacao() {
  const resposta = await fetch("/api/avaliacoes");

  if (resposta.status === 401) {
    document.getElementById("interacoesUsuario").style.display = "none";
    return;
  }

  if (!resposta.ok) {
    return;
  }

  const lista = await resposta.json();
  avaliacaoAtual = null;

  for (let i = 0; i < lista.length; i++) {
    if (midiaLocal) {
      if (lista[i].id === midiaLocal.id) {
        avaliacaoAtual = lista[i];
      }
    } else if (lista[i].id_externo === String(serieAtual.id) && lista[i].tipo === "serie" && lista[i].origem_api === "tvmaze") {
      avaliacaoAtual = lista[i];
    }
  }
  if (avaliacaoAtual) {
    notaUsuario.value = avaliacaoAtual.nota;
    reviewUsuario.value = avaliacaoAtual.review || "";
    atualizarEstrelas(avaliacaoAtual.nota);

    btnSalvarNota.textContent = "Atualizar Avaliação";
    btnExcluirAvaliacao.hidden = false;
  } else {
    notaUsuario.value = "";
    reviewUsuario.value = "";
    atualizarEstrelas(0);

    btnSalvarNota.textContent = "Salvar Avaliação";
    btnExcluirAvaliacao.hidden = true;
  }
}

btnSalvarNota.addEventListener("click", async () => {
  const nota = parseInt(notaUsuario.value);
  const review = reviewUsuario.value.trim();

  if (isNaN(nota) || nota < 1 || nota > 5) {
    alert("Selecione uma nota de 1 a 5.");
    return;
  }
  if (!review) {
    alert("Escreva um comentário.");
    return;
  }

  let resposta;

  if (avaliacaoAtual) {
    resposta = await fetch(`/api/avaliacoes/${avaliacaoAtual.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        nota: nota,
        review: review
      })
    });
  } else {
    let corpo;

    if (midiaLocal) {
      corpo = {
        id_midia: midiaLocal.id,
        nota: nota,
        review: review
      };
    } else {
      let poster = null;

      if (serieAtual.image != null) {
        poster = serieAtual.image.original;
      }

      corpo = {
        tipo: "serie",
        id_externo: serieAtual.id,
        titulo: serieAtual.name,
        poster: poster,
        nota: nota,
        review: review
      };
    }

    resposta = await fetch("/api/avaliacoes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(corpo)
    });
  }

  if (resposta.ok) {
    await atualizarAvaliacao();
    await carregarAvaliacoesPublicas();
  } else {
    const dados = await resposta.json();
    alert(dados.erro);
  }
});

btnExcluirAvaliacao.addEventListener("click", async () => {
  if (!avaliacaoAtual) {
    return;
  }

  if (!confirm("Deseja excluir sua avaliação?")) {
    return;
  }

  const resposta = await fetch(`/api/avaliacoes/${avaliacaoAtual.id}`, {
    method: "DELETE"
  });

  if (resposta.ok) {
    await atualizarAvaliacao();
    await carregarAvaliacoesPublicas();
  } else {
    const dados = await resposta.json();
    alert(dados.erro);
  }
});

async function carregarAvaliacoesPublicas() {
  let resposta;

  if (midiaLocal) {
    resposta = await fetch(`/api/avaliacoes/midia/${midiaLocal.id}`);
  } else {
    resposta = await fetch(`/api/avaliacoes/externa/serie/${serieAtual.id}`);
  }

  if (!resposta.ok) {
    return;
  }

  const lista = await resposta.json();
  const quantidade = lista.length;

  const section = document.getElementById("listaAvaliacoes");
  section.innerHTML = "";

  let texto = " avaliações";
  if (quantidade === 1) {
    texto = " avaliação";
  }
  document.getElementById("qtdAvaliacoes").textContent = quantidade + texto;

  if (quantidade === 0) {
    document.getElementById("mediaAvaliacoes").textContent = "Sem avaliações";
    document.getElementById("estrelasMedia").textContent = "";
    return;
  }

  let soma = 0;

  for (let i = 0; i < lista.length; i++) {
    soma += lista[i].nota;
  }

  const media = soma / quantidade;

  document.getElementById("mediaAvaliacoes").textContent =
    media.toFixed(1);

  const mediaArredondada = Math.round(media);

  document.getElementById("estrelasMedia").textContent =
    "★".repeat(mediaArredondada) + "☆".repeat(5 - mediaArredondada);

  for (let i = 0; i < lista.length; i++) {
    if (lista[i].review) {
      const comentario = document.createElement("div");
      comentario.className = "comentario-usuario";

      const nome = document.createElement("h5");
      nome.className = "nome-usuario";
      nome.textContent = lista[i].nome;

      const estrelas = document.createElement("p");
      estrelas.className = "estrelas-avaliacao";
      estrelas.textContent =
        "★".repeat(lista[i].nota) + "☆".repeat(5 - lista[i].nota);

      const review = document.createElement("p");
      review.className = "texto-comentario";
      review.textContent = lista[i].review;

      comentario.appendChild(nome);
      comentario.appendChild(estrelas);
      comentario.appendChild(review);

      section.appendChild(comentario);
    }
  }
}

if (idLocal) {
  buscarLocal();
} else {
  buscarSerie();
}