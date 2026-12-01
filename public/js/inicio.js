const API = "/api/sufragios/resultados";

// Gestion del DOM.
const cuerpoTabla = document.getElementById("tabla-resultados");

// Renderiza los resultados en la tabla.
function dibujarTabla(resultados) {
  if (resultados.length === 0) {
    cuerpoTabla.innerHTML = "<tr><td colspan='6' class='text-center'>No hay resultados</td></tr>";
    return;
  }

  cuerpoTabla.innerHTML = "";
// Renderiza cada resultado en una fila de la tabla.
  resultados.forEach((p) => {
    cuerpoTabla.innerHTML += `
      <tr>
        <td>${p.objetivo}</td>
        <td>${p.periodo}</td>
        <td>
          <span class="badge ${p.habilitado ? "badge-activo" : "badge-inactivo"}">
            ${p.habilitado ? "HABILITADO" : "INHABILITADO"}
          </span>
        </td>
        <td><strong>${p.candidato}</strong></td>
        <td>"${p.slogan}"</td>
        <td><strong>${p.total_votos}</strong></td>
      </tr>
    `;
  });
}

// Consulta la API REST para cargar los resultados.
async function cargarResultados() {
  try {
    const respuesta = await fetch(API);
    const resultado = await respuesta.json();
    dibujarTabla(resultado.data);
  } catch (e) {
    console.error(e);
  }
}

cargarResultados();
