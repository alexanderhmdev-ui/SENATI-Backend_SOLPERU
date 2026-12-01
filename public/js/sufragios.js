var form = document.getElementById("form-validar");
var selectProceso = document.getElementById("select-proceso");
var dni = document.getElementById("dni-sufragio");
var panel = document.getElementById("panel-cedula");
var lista = document.getElementById("lista-candidatos-voto");
var electorActual = null;
var procesoActual = null;

async function cargarProcesos() {
  try {
    var respuesta = await fetch("/api/procesos");
    var resultado = await respuesta.json();
    var procesos = resultado.data;
    selectProceso.innerHTML = "";

    for (var i = 0; i < procesos.length; i++) {
      var proceso = procesos[i];
      selectProceso.innerHTML += '<option value="' + proceso.id + '">' +
        proceso.objetivo + " (" + proceso.periodo + ")</option>";
    }
  } catch (error) {
    console.log(error);
  }
}

form.addEventListener("submit", function(event) {
  event.preventDefault();
  validarElector();
});

async function validarElector() {
  panel.style.display = "none";

  try {
    var respuesta = await fetch(
      "/api/sufragios/validar/" + selectProceso.value + "/" + dni.value.trim()
    );
    var resultado = await respuesta.json();

    if (!resultado.ok) {
      alert(resultado.message);
      return;
    }

    electorActual = resultado.data.trabajador;
    procesoActual = resultado.data.proceso;

    document.getElementById("datos-elector").textContent =
      "Elector: " + electorActual.nombres + " " + electorActual.apellidos +
      " (DNI: " + electorActual.dni + ")";

    var candidatos = resultado.data.candidatos;
    lista.innerHTML = "";

    if (candidatos.length === 0) {
      lista.innerHTML = '<p class="empty-cell">No hay candidatos inscritos. Regístralos en <a href="procesos.html">Procesos</a>.</p>';
    } else {
      for (var i = 0; i < candidatos.length; i++) {
        var candidato = candidatos[i];

        lista.innerHTML += '<div class="ballot-option"><button class="ballot-card" onclick="confirmarVoto(' +
          candidato.id + ')"><span class="ballot-name">Opción #' + (i + 1) + ": " +
          candidato.nombres + " " + candidato.apellidos + '</span><span class="slogan">"' +
          candidato.slogan + '"</span><span class="ballot-choice">Elegir</span></button></div>';
      }
    }

    panel.style.display = "";
  } catch (error) {
    console.log(error);
  }
}

async function confirmarVoto(idCandidato) {
  if (!confirm("¿Confirmas tu voto?")) return;

  try {
    var respuesta = await fetch("/api/sufragios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_proceso: procesoActual.id,
        id_trabajador: electorActual.id,
        id_candidato: idCandidato
      })
    });
    var resultado = await respuesta.json();

    alert(resultado.message);

    if (resultado.ok) {
      panel.style.display = "none";
      form.reset();
      electorActual = null;
      procesoActual = null;
    }
  } catch (error) {
    console.log(error);
  }
}

cargarProcesos();
