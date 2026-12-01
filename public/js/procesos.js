var API = "/api/procesos";
var formProceso = document.getElementById("form-proceso");
var formCandidato = document.getElementById("form-candidato");
var selectProceso = document.getElementById("cand-proceso");
var selectTrabajador = document.getElementById("cand-trabajador");
var contenedor = document.getElementById("contenedor-procesos");

async function cargarProcesos() {
  try {
    var respuesta = await fetch(API);
    var resultado = await respuesta.json();
    var procesos = resultado.data;
    selectProceso.innerHTML = "";
    contenedor.innerHTML = "";

    for (var i = 0; i < procesos.length; i++) {
      var proceso = procesos[i];
      var estado = "INHABILITADO";
      var clase = "status-inactive";
      var candidatos = "";

      if (proceso.habilitado) {
        estado = "HABILITADO";
        clase = "status-active";
      }

      selectProceso.innerHTML += '<option value="' + proceso.id + '">' +
        proceso.objetivo + " (" + proceso.periodo + ")</option>";

      for (var j = 0; j < proceso.candidatos.length; j++) {
        var candidato = proceso.candidatos[j];
        var propuestas = "";

        for (var k = 0; k < candidato.propuestas.length; k++) {
          propuestas += "<li>" + candidato.propuestas[k].descripcion + "</li>";
        }

        candidatos += '<article class="candidate-card"><h3>#' + (j + 1) + " - " +
          candidato.nombres + " " + candidato.apellidos + '</h3><p class="slogan">"' +
          candidato.slogan + '"</p><strong class="proposals-title">Propuestas:</strong><ul class="proposals-list">' +
          propuestas + "</ul></article>";
      }

      contenedor.innerHTML += '<section class="panel process-card"><div class="process-title-row"><h2>' +
        proceso.objetivo + " (" + proceso.periodo + ')</h2><span class="status-pill ' + clase + '">' +
        estado + '</span></div><p class="meta-line"><strong>Fecha:</strong> ' +
        String(proceso.fecha).slice(0, 10) + " | <strong>Horario:</strong> " + proceso.hora_inicio +
        " - " + proceso.hora_fin + " | <strong>Creado:</strong> " +
        new Date(proceso.fecha_creacion).toLocaleString() +
        '</p><div class="candidate-grid">' + candidatos + "</div></section>";
    }
  } catch (error) {
    console.log(error);
  }
}

async function cargarTrabajadores() {
  try {
    var respuesta = await fetch("/api/trabajadores");
    var resultado = await respuesta.json();
    var trabajadores = resultado.data;
    selectTrabajador.innerHTML = "";

    for (var i = 0; i < trabajadores.length; i++) {
      var trabajador = trabajadores[i];
      selectTrabajador.innerHTML += '<option value="' + trabajador.id + '">' + trabajador.dni + " - " +
        trabajador.apellidos + ", " + trabajador.nombres + "</option>";
    }
  } catch (error) {
    console.log(error);
  }
}

formProceso.addEventListener("submit", async function(event) {
  event.preventDefault();
  if (!confirm("¿Registrar este proceso?")) return;

  var proceso = {
    objetivo: document.getElementById("objetivo").value.trim(),
    periodo: document.getElementById("periodo").value.trim(),
    fecha: document.getElementById("fecha").value,
    hora_inicio: document.getElementById("hora_inicio").value,
    hora_fin: document.getElementById("hora_fin").value
  };

  try {
    var respuesta = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(proceso)
    });
    var resultado = await respuesta.json();

    if (!resultado.ok) {
      alert(resultado.message);
      return;
    }

    formProceso.reset();
    cargarProcesos();
  } catch (error) {
    console.log(error);
  }
});

formCandidato.addEventListener("submit", async function(event) {
  event.preventDefault();
  if (!confirm("¿Registrar este candidato?")) return;

  var candidato = {
    id_trabajador: Number(selectTrabajador.value),
    slogan: document.getElementById("cand-slogan").value.trim(),
    propuestas: [
      document.getElementById("prop-1").value.trim(),
      document.getElementById("prop-2").value.trim(),
      document.getElementById("prop-3").value.trim()
    ]
  };

  try {
    var respuesta = await fetch(API + "/" + selectProceso.value + "/candidatos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(candidato)
    });
    var resultado = await respuesta.json();

    if (!resultado.ok) {
      alert(resultado.message);
      return;
    }

    formCandidato.reset();
    cargarProcesos();
  } catch (error) {
    console.log(error);
  }
});

cargarProcesos();
cargarTrabajadores();
