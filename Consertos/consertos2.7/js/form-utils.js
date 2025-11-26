// form-utils.js: Agrupa funções utilitárias como formatação de telefone, data e valor monetário, além da lógica para o componente Date Picker (mostrar, mudar mês, selecionar data) e a função de limpeza do formulário.

function formatarTelefone(input) {
  let valor = input.value.replace(/\D/g, "");

  if (valor.length <= 10) {
    valor = valor.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, "($1) $2-$3");
  } else {
    valor = valor.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, "($1) $2-$3");
  }

  input.value = valor;
}

function formatarDataInput(event) {
  const input = event.target;
  let valor = input.value.replace(/\D/g, "");

  if (valor.length <= 2) {
    input.value = valor;
  } else if (valor.length <= 4) {
    input.value = valor.slice(0, 2) + "/" + valor.slice(2);
  } else {
    input.value =
      valor.slice(0, 2) + "/" + valor.slice(2, 4) + "/" + valor.slice(4, 8);
  }
}

function formatarValorDinamico(input) {
  let valor = input.value.replace(/\D/g, "");

  if (valor === "") {
    input.value = "";
    return;
  }

  valor = (parseFloat(valor) / 100).toFixed(2);
  valor = valor.replace(".", ",");
  valor = valor.replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1.");
  input.value = "R$ " + valor;
}

function validarCampo(input) {
  if (input.hasAttribute("required") && !input.value.trim()) {
    input.style.borderColor = "var(--cor-perigo)";
    return false;
  }
  input.style.borderColor = "";
  return true;
}

function limparFormulario() {
  const form = document.querySelector(".formulario-conteudo");
  if (!form) return;

  const inputs = form.querySelectorAll("input, textarea, select");
  inputs.forEach((input) => {
    if (input.type === "checkbox" || input.type === "radio") {
      input.checked = false;
    } else if (input.id !== "ordem") {
      input.value = "";
    }
  });

  document.querySelectorAll(".tags-container").forEach((container) => {
    container.innerHTML = "";
  });

  document.querySelectorAll('input[type="hidden"]').forEach((input) => {
    input.value = "";
  });
}

let mesAtual = new Date().getMonth();
let anoAtual = new Date().getFullYear();
let dataSelecionada = null;

function mostrarDatePicker(botao) {
  const container = botao.closest(".container-data");
  const datePicker = container.querySelector(".date-picker");

  document.querySelectorAll(".date-picker").forEach((dp) => {
    if (dp !== datePicker) dp.style.display = "none";
  });

  datePicker.style.display =
    datePicker.style.display === "block" ? "none" : "block";

  if (datePicker.style.display === "block") {
    renderizarCalendario(container);
  }
}

function renderizarCalendario(container) {
  const grid = container.querySelector(".date-picker-grid");
  const mesAno = container.querySelector("#mesAnoAtual");

  const meses = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ];

  mesAno.textContent = `${meses[mesAtual]} ${anoAtual}`;

  const primeiroDia = new Date(anoAtual, mesAtual, 1).getDay();
  const diasNoMes = new Date(anoAtual, mesAtual + 1, 0).getDate();

  let html = "";

  ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].forEach((dia) => {
    html += `<div class="dia-semana">${dia}</div>`;
  });

  for (let i = 0; i < primeiroDia; i++) {
    html += '<div class="dia-outro-mes"></div>';
  }

  const hoje = new Date();
  for (let dia = 1; dia <= diasNoMes; dia++) {
    const dataCompleta = new Date(anoAtual, mesAtual, dia);
    const ehHoje =
      hoje.getDate() === dia &&
      hoje.getMonth() === mesAtual &&
      hoje.getFullYear() === anoAtual;

    const classe = ehHoje ? "dia dia-atual" : "dia";
    html += `<div class="${classe}" onclick="selecionarData(${dia}, this)">${dia}</div>`;
  }

  grid.innerHTML = html;
}

function mudarMes(direcao) {
  mesAtual += direcao;

  if (mesAtual > 11) {
    mesAtual = 0;
    anoAtual++;
  } else if (mesAtual < 0) {
    mesAtual = 11;
    anoAtual--;
  }

  const container = document
    .querySelector('.date-picker[style*="block"]')
    .closest(".container-data");
  renderizarCalendario(container);
}

function selecionarData(dia, elemento) {
  const container = elemento.closest(".container-data");
  const input = container.querySelector(".entrada-data");
  const datePicker = container.querySelector(".date-picker");

  container.querySelectorAll(".dia-selecionado").forEach((el) => {
    el.classList.remove("dia-selecionado");
  });

  elemento.classList.add("dia-selecionado");

  const diaFormatado = String(dia).padStart(2, "0");
  const mesFormatado = String(mesAtual + 1).padStart(2, "0");
  input.value = `${diaFormatado}/${mesFormatado}/${anoAtual}`;

  dataSelecionada = new Date(anoAtual, mesAtual, dia);

  datePicker.style.display = "none";
}

document.addEventListener("click", (e) => {
  if (!e.target.closest(".container-data")) {
    document.querySelectorAll(".date-picker").forEach((dp) => {
      dp.style.display = "none";
    });
  }
});

window.formatarTelefone = formatarTelefone;
window.formatarDataInput = formatarDataInput;
window.formatarValorDinamico = formatarValorDinamico;
window.validarCampo = validarCampo;
window.limparFormulario = limparFormulario;
window.mostrarDatePicker = mostrarDatePicker;
window.mudarMes = mudarMes;
window.selecionarData = selecionarData;
