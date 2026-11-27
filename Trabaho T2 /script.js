// Trabalho T2 - Ajax com JSON (jQuery - $.ajax)
// Aluno: Breno Cauã Vialle da Silva - VP3032043

const URL_LISTAR = "https://epansani.com.br/2026/dwe1/ajax/list.php";
const URL_INSERIR = "https://epansani.com.br/2026/dwe1/ajax/ins.php";
const URL_EXCLUIR = "https://epansani.com.br/2026/dwe1/ajax/rem.php";

$(function () {
  const $form = $("#formContato");
  const $nome = $("#nome");
  const $email = $("#email");
  const $btnGravar = $("#btnGravar");
  const $btnLimpar = $("#btnLimpar");
  const $btnAtualizar = $("#btnAtualizar");
  const $corpoTabela = $("#corpoTabela");
  const $contador = $("#contador");
  const $mensagem = $("#mensagem");

  function mostrarMensagem(texto, tipo) {
    const $alerta = $("<div>")
      .addClass("alert alert-" + tipo + " mb-0 py-2 small")
      .text(texto);
    $mensagem.empty().append($alerta);
  }

  function enviarJSON(url, dados) {
    return $.ajax({
      url: url,
      method: "POST",
      contentType: "application/json",
      data: JSON.stringify(dados),
      dataType: "json",
    });
  }

  function linhaAviso(texto, classe) {
    const $td = $("<td>")
      .attr("colspan", 3)
      .addClass("text-center py-4 " + classe)
      .text(texto);
    return $("<tr>").append($td);
  }

  function carregarTabela() {
    return $.ajax({
      url: URL_LISTAR,
      method: "GET",
      dataType: "json",
    })
      .done(function (lista) {
        desenharTabela(lista);
      })
      .fail(function () {
        $corpoTabela
          .empty()
          .append(
            linhaAviso(
              "Não foi possível carregar os contatos. Tente atualizar a tabela.",
              "text-danger",
            ),
          );
        mostrarMensagem("Erro ao buscar a listagem de contatos.", "danger");
      });
  }

  function desenharTabela(lista) {
    $corpoTabela.empty();
    $contador.text(lista.length);

    if (lista.length === 0) {
      $corpoTabela.append(
        linhaAviso("Nenhum contato cadastrado.", "text-muted"),
      );
      return;
    }

    $.each(lista, function (i, contato) {
      const $tdNome = $("<td>").addClass("fw-medium").text(contato.nome);
      const $tdEmail = $("<td>").text(contato.email);

      const $btn = $("<button>")
        .attr("type", "button")
        .addClass("btn btn-sm btn-outline-danger")
        .append($("<i>").addClass("bi bi-trash"))
        .append(document.createTextNode(" Apagar"))
        .on("click", function () {
          excluirContato(contato.id, contato.nome, $btn);
        });
      const $tdAcao = $("<td>").addClass("text-end").append($btn);

      $("<tr>").append($tdNome, $tdEmail, $tdAcao).appendTo($corpoTabela);
    });
  }

  function gravarContato(evento) {
    evento.preventDefault();

    const nome = $.trim($nome.val());
    const email = $.trim($email.val());

    if (nome === "" || email === "") {
      mostrarMensagem("Preencha o nome e o e-mail antes de gravar.", "warning");
      (nome === "" ? $nome : $email).trigger("focus");
      return;
    }

    $btnGravar.prop("disabled", true);

    enviarJSON(URL_INSERIR, { nome: nome, email: email })
      .done(function (resultado) {
        mostrarMensagem(
          resultado.mensagem,
          resultado.ok ? "success" : "danger",
        );
        if (resultado.ok) {
          $nome.val("");
          $email.val("");
          carregarTabela();
        }
      })
      .fail(function () {
        mostrarMensagem(
          "Não foi possível se comunicar com o servidor. Tente novamente.",
          "danger",
        );
      })
      .always(function () {
        $btnGravar.prop("disabled", false);
      });
  }

  function excluirContato(id, nome, $botao) {
    if (!confirm('Deseja realmente excluir o contato "' + nome + '"?')) {
      return;
    }

    $botao.prop("disabled", true);

    enviarJSON(URL_EXCLUIR, { id: id })
      .done(function (resultado) {
        mostrarMensagem(
          resultado.mensagem,
          resultado.ok ? "success" : "danger",
        );
        carregarTabela();
      })
      .fail(function () {
        mostrarMensagem(
          "Não foi possível se comunicar com o servidor. Tente novamente.",
          "danger",
        );
        $botao.prop("disabled", false);
      });
  }

  $form.on("submit", gravarContato);

  $btnLimpar.on("click", function () {
    $nome.val("");
    $email.val("");
    $nome.trigger("focus");
  });

  $btnAtualizar.on("click", carregarTabela);

  carregarTabela();
});
