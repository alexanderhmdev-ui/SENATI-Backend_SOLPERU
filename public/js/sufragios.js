const API = "/api/sufragios";
const API_PROCESOS = "/api/procesos";

// Gestion del DOM.
const formValidar = document.getElementById("form-validar");
const selectProceso = document.getElementById("select-proceso");
const dni = document.getElementById("dni-sufragio");
const panelCedula = document.getElementById("panel-cedula");
const listaCandidatos = document.getElementById("lista-candidatos-voto");

let electorActual = null;
let procesoActual = null;

// Llena el selector con los procesos electorales.
async function cargarProcesos() {
  try {
    const respuesta = await fetch(API_PROCESOS);
    const resultado = await respuesta.json();
    selectProceso.innerHTML = "";

    resultado.data.forEach((p) => {
      selectProceso.innerHTML += `
        <option value="${p.id}">
          ${p.objetivo} (${p.periodo}) - ${p.habilitado ? "HABILITADO" : "INHABILITADO"}
        </option>
      `;
    });
  } catch (e) {
    console.error(e);
  }
}

// Valida al elector y muestra las opciones de voto.
async function validarElector(idProceso, numeroDni) {
  try {
    const respuesta = await fetch(`${API}/validar/${idProceso}/${numeroDni}`);
    const resultado = await respuesta.json();

    if (!resultado.ok) {
      alert(resultado.message);
      return;
    }

    electorActual = resultado.data.trabajador;
    procesoActual = resultado.data.proceso;

    document.getElementById("datos-elector").textContent =
      `Elector: ${electorActual.nombres} ${electorActual.apellidos} (DNI: ${electorActual.dni})`;

    listaCandidatos.innerHTML = "";

    resultado.data.candidatos.forEach((c, i) => {
      listaCandidatos.innerHTML += `
        <div class="col-12 col-md-6 col-xl-4">
          <button type="button" class="voto-card p-3" onclick="confirmarVoto(${c.id}, '${c.nombres} ${c.apellidos}')">
            <span class="d-block fw-semibold mb-2">Opcion #${i + 1}: ${c.nombres} ${c.apellidos}</span>
            <span class="slogan d-block mb-3">"${c.slogan}"</span>
            <span class="btn-solid theme-primary d-inline-flex align-items-center px-3 py-2">Seleccionar candidato</span>
          </button>
        </div>
      `;
    });

    panelCedula.style.display = "";
  } catch (e) {
    console.error(e);
  }
}

// Registra el voto en la API REST.
async function confirmarVoto(idCandidato, nombreCandidato) {
  const confirmar = confirm(`¿Estas seguro que desea registrar su voto por ${nombreCandidato}?`);
  if (!confirmar) return;

  try {
    const respuesta = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_proceso: procesoActual.id,
        id_trabajador: electorActual.id,
        id_candidato: idCandidato
      })
    });
    const resultado = await respuesta.json();

    if (!resultado.ok) {
      console.error("No se pudo registrar el voto");
      alert(resultado.message);
      return;
    }

    alert(resultado.message);
    panelCedula.style.display = "none";
    dni.value = "";
    electorActual = null;
    procesoActual = null;
  } catch (e) {
    console.error(e);
  }
}

formValidar.addEventListener("submit", function (e) {
  e.preventDefault();
  validarElector(selectProceso.value, dni.value.trim());
});

cargarProcesos();
