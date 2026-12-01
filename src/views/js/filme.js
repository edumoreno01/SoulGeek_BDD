async function carregarFilmes() {
  const section = document.getElementById("resultados");
  try {
    const nomeFilme = document.getElementById("campoBusca").value.trim();
    if (nomeFilme === "") {
      section.innerHTML = "";
      const p = document.createElement("p");
      p.innerText = "Por favor, digite o nome de um filme.";
      p.className = "fs-3 fw-bold text-center mt-5 text-secondary";
      section.appendChild(p);
      return;
    }
    section.innerHTML = "";
    const p = document.createElement("p");
    p.innerText = "Carregando filmes...";
    p.className = "fs-3 fw-bold text-center mt-5 text-secondary";
    section.appendChild(p);
    const resposta = await fetch(
      `https://www.omdbapi.com/?s=${nomeFilme}&apikey=8e5cb150`,
    );
    const dados = await resposta.json();
    mostrarNaTela(dados.Search);
  } catch (erro) {
    section.innerHTML = "";
    const p = document.createElement("p");
    p.innerText = erro;
    p.className = "text-danger fs-3 fw-bold text-center mt-3";
    section.appendChild(p);
  }
}
function mostrarNaTela(filmes) {
  const section = document.getElementById("resultados");
  section.innerHTML = "";

  if (!filmes || filmes.length === 0) {
    const h3 = document.createElement("h3");
    h3.innerText = "Nenhum Filme encontrado";
    h3.className = "fw-bold text-center mt-5 text-secondary";
    section.appendChild(h3);
    return;
  }

  filmes.forEach((filme) => {
    const cartao = document.createElement("div");
    cartao.className = "col-6 col-md-4 col-lg-2";

    const a = document.createElement("a");
    a.addEventListener("click", () => {
      localStorage.setItem("FilmeSelecionado", filme.imdbID);
    });
    a.href = `/detalhes-filme`;
    a.className = "media-card";

    const imagem = document.createElement("img");
    imagem.className = "img-fluid";

    const titulo = document.createElement("div");
    titulo.innerText = filme.Title;
    titulo.className = "media-title";

        if (filme.Poster == "N/A") {
      imagem.src = "https://via.placeholder.com/210x295?text=Sem+Imagem";
      titulo.style.opacity = "1";
    } else {
      imagem.src = filme.Poster;
    }
    a.appendChild(imagem);
    a.appendChild(titulo);

    cartao.appendChild(a);
    section.appendChild(cartao);
  });
}
carregarLocais("filme", "/detalhes-filme");