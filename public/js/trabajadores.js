var API = "/api/trabajadores";
var form = document.getElementById("form-trabajador");
var cuerpo = document.getElementById("tabla-trabajadores");
var total = document.getElementById("total-trabajadores");

async function cargarTrabajadores() {
  try {
    var respuesta = await fetch(API);
    var resultado = await respuesta.json();
    var trabajadores = resultado.data;
    total.textContent = trabajadores.length;

    if (trabajadores.length === 0) {
      cuerpo.innerHTML = '<tr><td colspan="8">No hay trabajadores registrados.</td></tr>';
    } else {
      cuerpo.innerHTML = "";
      for (var i = 0; i < trabajadores.length; i++) {
        var trabajador = trabajadores[i];

        cuerpo.innerHTML += "<tr><td>" + trabajador.id + "</td><td>" + trabajador.dni +
          "</td><td>" + trabajador.apellidos + "</td><td>" + trabajador.nombres + "</td><td>" +
          trabajador.genero + "</td><td>" + String(trabajador.fechanacimiento).slice(0, 10) +
          "</td><td>" + trabajador.tipocontrato.toUpperCase() +
          '</td><td><button class="button button-danger" onclick="eliminarTrabajador(' +
          trabajador.id + ')">Eliminar</button></td></tr>';
      }
    }
  } catch (error) {
    console.log(error);
  }
}

async function eliminarTrabajador(id) {
  if (!confirm("¿Eliminar este trabajador?")) return;

  try {
    var respuesta = await fetch(API + "/" + id, { method: "DELETE" });
    var resultado = await respuesta.json();

    alert(resultado.message);
    if (resultado.ok) cargarTrabajadores();
  } catch (error) {
    console.log(error);
  }
}

form.addEventListener("submit", async function(event) {
  event.preventDefault();
  if (!confirm("¿Registrar este trabajador?")) return;

  var trabajador = {
    dni: document.getElementById("dni").value.trim(),
    apellidos: document.getElementById("apellidos").value.trim(),
    nombres: document.getElementById("nombres").value.trim(),
    genero: document.getElementById("genero").value,
    fechanacimiento: document.getElementById("fechanacimiento").value,
    tipocontrato: document.getElementById("tipocontrato").value
  };

  try {
    var respuesta = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(trabajador)
    });
    var resultado = await respuesta.json();

    if (!resultado.ok) {
      alert(resultado.message);
      return;
    }

    form.reset();
    document.getElementById("dni").focus();
    cargarTrabajadores();
  } catch (error) {
    console.log(error);
  }
});

cargarTrabajadores();
