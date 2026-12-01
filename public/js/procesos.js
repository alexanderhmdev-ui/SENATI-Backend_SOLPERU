const API = "/api/procesos";
const API_TRABAJADORES = "/api/trabajadores";

// Gestion del DOM.
const contenedorProcesos = document.getElementById("contenedor-procesos");
const formProceso = document.getElementById("form-proceso");
const formCandidato = document.getElementById("form-candidato");
const selectProceso = document.getElementById("cand-proceso");
const selectTrabajador = document.getElementById("cand-trabajador");
const objetivo = document.getElementById("objetivo");
const periodo = document.getElementById("periodo");
const fecha = document.getElementById("fecha");
const horaInicio = document.getElementById("hora_inicio");
const horaFin = document.getElementById("hora_fin");
const slogan = document.getElementById("cand-slogan");
const propuesta1 = document.getElementById("prop-1");
const propuesta2 = document.getElementById("prop-2");
const propuesta3 = document.getElementById("prop-3");

// Renderiza los procesos, candidatos y propuestas.
function dibujarProcesos(procesos) {
  selectProceso.innerHTML = procesos
    .map((p) => `<option value="${p.id}">${p.objetivo} (${p.periodo})</option>`)
    .join("");

  contenedorProcesos.innerHTML = procesos.map((p) => `
      <section class="card border-0 shadow-sm mb-4">
        <div class="card-body p-3 p-md-4">
          <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
            <h2 class="h5 mb-0">${p.objetivo} (${p.periodo})</h2>
            <span class="badge ${p.habilitado ? "badge-activo" : "badge-inactivo"}">
              ${p.habilitado ? "HABILITADO" : "INHABILITADO"}
            </span>
          </div>
          <p class="process-meta mb-3">
            <strong>Fecha:</strong> ${String(p.fecha).split("T")[0]} |
            <strong>Horario:</strong> ${p.hora_inicio} - ${p.hora_fin} |
            <strong>Creado:</strong> ${new Date(p.fecha_creacion).toLocaleString()}
          </p>
          <div class="row g-3">
            ${p.candidatos.map((c, i) => `
              <div class="col-12 col-md-6 col-xl-4">
                <article class="candidato-card p-3">
                  <h3 class="h6">#${i + 1} - ${c.nombres} ${c.apellidos}</h3>
                  <p class="slogan mb-2">"${c.slogan}"</p>
                  <strong>Propuestas:</strong>
                  <ul class="propuestas-list mb-0">
                    ${c.propuestas.map((propuesta) => `<li>${propuesta.descripcion}</li>`).join("")}
                  </ul>
                </article>
              </div>
            `).join("")}
          </div>
        </div>
      </section>
    `).join("");
}

// Consulta la API REST para cargar los procesos.
async function cargarProcesos() {
  try {
    const respuesta = await fetch(API);
    const resultado = await respuesta.json();
    dibujarProcesos(resultado.data);
  } catch (e) {
    console.error(e);
  }
}

// Llena el selector con los trabajadores registrados.
async function cargarTrabajadores() {
  try {
    const respuesta = await fetch(API_TRABAJADORES);
    const resultado = await respuesta.json();
    selectTrabajador.innerHTML = "";

    resultado.data.forEach((t) => {
      selectTrabajador.innerHTML += `<option value="${t.id}">${t.dni} - ${t.apellidos}, ${t.nombres}</option>`;
    });
  } catch (e) {
    console.error(e);
  }
}

// Registra un nuevo proceso.
async function guardarProceso() {
  const proceso = {
    objetivo: objetivo.value.trim(),
    periodo: periodo.value.trim(),
    fecha: fecha.value,
    hora_inicio: horaInicio.value,
    hora_fin: horaFin.value
  };

  try {
    const respuesta = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(proceso)
    });
    const resultado = await respuesta.json();

    if (!resultado.ok) {
      console.error("No se pudo crear el proceso");
      alert(resultado.message);
      return;
    }

    cargarProcesos();
    formProceso.reset();
  } catch (e) {
    console.error(e);
  }
}

// Registra un candidato y sus propuestas.
async function guardarCandidato() {
  const candidato = {
    id_trabajador: Number(selectTrabajador.value),
    slogan: slogan.value.trim(),
    propuestas: [propuesta1.value, propuesta2.value, propuesta3.value]
  };

  try {
    const respuesta = await fetch(`${API}/${selectProceso.value}/candidatos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(candidato)
    });
    const resultado = await respuesta.json();

    if (!resultado.ok) {
      console.error("No se pudo registrar el candidato");
      alert(resultado.message);
      return;
    }

    cargarProcesos();
    cargarTrabajadores();
    formCandidato.reset();
  } catch (e) {
    console.error(e);
  }
}

formProceso.addEventListener("submit", function (e) {
  e.preventDefault();

  const confirmar = confirm("¿Estas seguro de registrar el proceso?");
  if (!confirmar) return;

  guardarProceso();
});

formCandidato.addEventListener("submit", function (e) {
  e.preventDefault();

  const confirmar = confirm("¿Estas seguro de registrar el candidato?");
  if (!confirmar) return;

  guardarCandidato();
});

cargarProcesos();
cargarTrabajadores();
