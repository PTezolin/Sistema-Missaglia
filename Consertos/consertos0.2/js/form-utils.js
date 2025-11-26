/**
 * Funções auxiliares para formatação e validação de campos
 */

// Formata telefone (XX) XXXXX-XXXX
function formatarTelefone(input) {
  let valor = input.value.replace(/\D/g, "");

  if (valor.length <= 10) {
    valor = valor.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, "($1) $2-$3");
  } else {
    valor = valor.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, "($1) $2-$3");
  }

  input.value = valor;
}

// Formata valor monetário
function formatarValor(input) {
  let valor = input.value.replace(/\D/g, "");
  valor = (parseFloat(valor) / 100).toFixed(2);
  valor = valor.replace(".", ",");
  valor = valor.replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1.");
  input.value = "R$ " + valor;
}

// Valida campo obrigatório
function validarCampo(input) {
  if (input.hasAttribute("required") && !input.value.trim()) {
    input.style.borderColor = "var(--cor-perigo)";
    return false;
  }
  input.style.borderColor = "";
  return true;
}

// Exibe mensagem de erro
function exibirErro(input, valido) {
  if (!valido) {
    input.style.borderColor = "var(--cor-perigo)";
  } else {
    input.style.borderColor = "";
  }
}

// Limpa formulário
function limparFormulario() {
  const form = document.querySelector(".formulario-conteudo");
  if (form) {
    const inputs = form.querySelectorAll("input, textarea, select");
    inputs.forEach((input) => {
      if (input.type === "checkbox" || input.type === "radio") {
        input.checked = false;
      } else if (input.id !== "ordem") {
        input.value = "";
      }
    });
  }
}
