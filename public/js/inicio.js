var cuerpoTabla = document.getElementById("tabla-resultados");

async function cargarResultados() {
  try {
    var respuesta = await fetch("/api/sufragios/resultados");
    var resultado = await respuesta.json();
    if (resultado.data.length === 0) {
      cuerpoTabla.innerHTML = '<tr><td colspan="6">No hay resultados.</td></tr>';
    } else {
      cuerpoTabla.innerHTML = "";
      for (var i = 0; i < resultado.data.length; i++) {
        var proceso = resultado.data[i];
        var estado = "INHABILITADO";
        var clase = "status-inactive";

        if (proceso.habilitado) {
          estado = "HABILITADO";
          clase = "status-active";
        }

        cuerpoTabla.innerHTML += "<tr><td>" + proceso.objetivo + "</td><td>" + proceso.periodo +
          '</td><td><span class="status-pill ' + clase + '">' + estado + "</span></td><td>" +
          proceso.candidato + "</td><td>" + proceso.slogan + "</td><td>" + proceso.total_votos + "</td></tr>";
      }
    }

  } catch (error) {
    console.log(error);
  }
}

cargarResultados();
