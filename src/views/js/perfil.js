const perfilDeslogado = document.getElementById("perfilDeslogado");
const perfilLogado = document.getElementById("perfilLogado");
let idUsuario;
let idEditando = null
async function carregarPerfil() {
  const respostaSessao = await fetch("/usuarios/sessao");
  if (!respostaSessao.ok) {
    return;
  }
  const sessao = await respostaSessao.json();
  idUsuario = sessao.id;
  const respostaUsuario = await fetch("/usuarios/" + sessao.id);
  const usuario = await respostaUsuario.json();

  document.getElementById("nomeUsuario").textContent = usuario.nome;
  document.getElementById("emailUsuario").textContent = usuario.email;
  document.getElementById("editarNome").value = usuario.nome;
  document.getElementById("editarEmail").value = usuario.email;

  perfilDeslogado.style.display = "none";
  perfilLogado.style.display = "block";
  if (sessao.perfil === "admin") {
    document.getElementById("painelAdmin").style.display = "block";
    carregarMidiasLocais();
  }

  carregarCurtidos();
  carregarWatchlist();
  carregarAvaliados();
}

function criarCartao(midia) {
  let imagemSrc = midia.poster;
  if (!imagemSrc) {
    imagemSrc = "https://via.placeholder.com/210x295?text=Sem+Imagem";
  }

  let link = "/midias";
  if (midia.tipo === "filme") {
    link = "/detalhes-filme";
  }

  const cartao = document.createElement("div");
  cartao.className = "col-6 col-md-4 col-lg-2";

  const a = document.createElement("a");
  if (midia.origem_api === "local") {
    link = link + "?id=" + midia.id;
  }
  a.href = link;
  a.className = "media-card";
  a.addEventListener("click", () => {
    if (midia.tipo === "filme") {
      localStorage.setItem("FilmeSelecionado", midia.id_externo);
    } else {
      localStorage.setItem("serieSelecionada", midia.id_externo);
    }
  });

  const imagem = document.createElement("img");
  imagem.className = "img-fluid";
  imagem.src = imagemSrc;

  const titulo = document.createElement("div");
  titulo.className = "media-title";
  titulo.textContent = midia.titulo;
  if (!midia.poster) {
    titulo.style.opacity = "1";
  }

  a.appendChild(imagem);
  a.appendChild(titulo);
  cartao.appendChild(a);
  return cartao;
}

async function carregarCurtidos() {
  const resposta = await fetch("/api/curtidos");
  const lista = await resposta.json();

  document.getElementById("qtdCurtidos").textContent = lista.length;

  const section = document.getElementById("listaCurtidos");
  for (let i = 0; i < lista.length; i++) {
    section.appendChild(criarCartao(lista[i]));
  }
}

async function carregarWatchlist() {
  const resposta = await fetch("/api/watchlist");
  const lista = await resposta.json();

  document.getElementById("qtdWatchlist").textContent = lista.length;

  const section = document.getElementById("listaWatchlist");
  for (let i = 0; i < lista.length; i++) {
    section.appendChild(criarCartao(lista[i]));
  }
}

const btnSalvarEdicao = document.getElementById("btnSalvarEdicao");

btnSalvarEdicao.addEventListener("click", async () => {
  const nome = document.getElementById("editarNome").value;
  const email = document.getElementById("editarEmail").value.toLowerCase();
  const senha = document.getElementById("editarSenha").value;
  const confirmacao = document.getElementById("editarConfirmacaoSenha").value;

  if (!nome || !email) {
    alert("Preencha nome e e-mail");
    return;
  }
  if (!document.getElementById("editarEmail").checkValidity()) {
    alert("Digite um e-mail válido.");
    return;
  }
  if (senha !== confirmacao) {
    alert("As senhas não conferem");
    return;
  }
  if (senha !== "" && senha.length < 6) {
    alert("A senha deve ter pelo menos 6 caracteres");
    return;
  }

  const corpo = { nome, email };
  if (senha !== "") {
    corpo.senha = senha;
  }

  const resposta = await fetch("/usuarios/" + idUsuario, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });

  const dados = await resposta.json();
  if (resposta.ok) {
    alert("Conta atualizada!");
    location.reload();
  } else {
    alert(dados.erro);
  }
});

const btnExcluirConta = document.getElementById("btnExcluirConta");

btnExcluirConta.addEventListener("click", async () => {
  const confirmado = confirm("Tem certeza? Essa ação não pode ser desfeita.");
  if (!confirmado) {
    return;
  }

  const resposta = await fetch("/usuarios/" + idUsuario, {
    method: "DELETE",
  });

  if (resposta.ok) {
    alert("Conta excluída.");
    location.href = "/";
  } else {
    const dados = await resposta.json();
    alert(dados.erro);
  }
});

async function carregarMidiasLocais() {
  const resposta = await fetch("/api/midias");
  const lista = await resposta.json();

  const div = document.getElementById("listaMidiasLocais");
  div.innerHTML = "";

  for (let i = 0; i < lista.length; i++) {
    const midia = lista[i];
    if (midia.origem_api !== "local") {
      continue;
    }

    const linha = document.createElement("div");
    linha.className = "d-flex align-items-center gap-2 mb-2";
    const texto = document.createElement("span");
    let ano = "sem ano";
    if (midia.ano) {
      ano = midia.ano;
    }
    texto.textContent = midia.titulo + " (" + midia.tipo + ", " + ano + ")";

    const botao = document.createElement("button");
    botao.className = "btn";
    botao.textContent = "Excluir";
    botao.addEventListener("click", async () => {
      if (!confirm("Excluir " + midia.titulo + "?")) {
        return;
      }
      const resp = await fetch("/api/midias/" + midia.id, { method: "DELETE" });
      if (resp.ok) {
        if (idEditando === midia.id) {
          sairDaEdicao();
        }
        carregarMidiasLocais();
      } else {
        const dados = await resp.json();
        alert(dados.erro);
      }
    });
    const botaoEditar = document.createElement("button");
    botaoEditar.className = "btn";
    botaoEditar.textContent = "Editar";
    botaoEditar.addEventListener("click", () => {
      idEditando = midia.id;
      document.getElementById("adminTitulo").value = midia.titulo;
      document.getElementById("adminTipo").value = midia.tipo;
      document.getElementById("adminAno").value = midia.ano || "";
      document.getElementById("adminGenero").value = midia.genero || "";
      document.getElementById("adminPoster").value = midia.poster || "";
      document.getElementById("adminSinopse").value = midia.sinopse || "";
      btnCadastrarMidia.textContent = "Salvar alterações";
      document.getElementById("btnCancelarEdicao").style.display = "inline-block";
    });

    linha.appendChild(texto);
    linha.appendChild(botao);
    linha.appendChild(botaoEditar);
    div.appendChild(linha);
  }
}

const btnCadastrarMidia = document.getElementById("btnCadastrarMidia");

btnCadastrarMidia.addEventListener("click", async () => {
  const titulo = document.getElementById("adminTitulo").value.trim();
  const tipo = document.getElementById("adminTipo").value;
  const ano = document.getElementById("adminAno").value;
  const genero = document.getElementById("adminGenero").value;
  const poster = document.getElementById("adminPoster").value;
  const sinopse = document.getElementById("adminSinopse").value;

  if (!titulo) {
    alert("Digite o título");
    return;
  }
  let resposta;
  let mensagem;
  if (idEditando === null) {
    mensagem = "Mídia cadastrada!";
    resposta = await fetch("/api/midias", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titulo, tipo, ano, genero, poster, sinopse }),
    });
  } else {
    mensagem = "Mídia atualizada!";
    resposta = await fetch("/api/midias/" + idEditando, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titulo, tipo, ano, genero, poster, sinopse }),
    });
  }

  const dados = await resposta.json();
  if (resposta.ok) {
    alert(mensagem);
    sairDaEdicao();
    carregarMidiasLocais();
  } else {
    alert(dados.erro);
  }
});
document.getElementById("btnCancelarEdicao").addEventListener("click", sairDaEdicao);

async function carregarAvaliados() {
  const resposta = await fetch("/api/avaliacoes");
  const lista = await resposta.json();

  const section = document.getElementById("listaAvaliados");

  let soma = 0;
  let media = 0;
  for (let i = 0; i < lista.length; i++) {
    section.appendChild(criarCartao(lista[i]));
    soma = soma + lista[i].nota;
  }

  if (lista.length === 0) {
    document.getElementById("qtdNotas").textContent = 0;
  } else {
    media = soma / lista.length;
    document.getElementById("qtdNotas").textContent = media.toFixed(1);
  }
}

function sairDaEdicao() {
  idEditando = null;
  btnCadastrarMidia.textContent = "Cadastrar";
  document.getElementById("btnCancelarEdicao").style.display = "none";
  document.getElementById("adminTitulo").value = "";
  document.getElementById("adminAno").value = "";
  document.getElementById("adminGenero").value = "";
  document.getElementById("adminPoster").value = "";
  document.getElementById("adminSinopse").value = "";
  
}

carregarPerfil();
