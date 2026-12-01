const API = "/api/trabajadores";

// Gestion del DOM.
const formTrabajador = document.getElementById("form-trabajador");
const cuerpoTabla = document.getElementById("tabla-trabajadores");
const totalTrabajadores = document.getElementById("total-trabajadores");
const dni = document.getElementById("dni");
const apellidos = document.getElementById("apellidos");
const nombres = document.getElementById("nombres");
const genero = document.getElementById("genero");
const fechaNacimiento = document.getElementById("fechanacimiento");
const tipoContrato = document.getElementById("tipocontrato");

// Renderiza los trabajadores en la tabla.
function dibujarTabla(trabajadores) {
  totalTrabajadores.textContent = trabajadores.length;

  if (trabajadores.length === 0) {
    cuerpoTabla.innerHTML = "<tr><td colspan='8' class='text-center'>No hay trabajadores</td></tr>";
    return;
  }

  cuerpoTabla.innerHTML = "";

  trabajadores.forEach((t) => {
    cuerpoTabla.innerHTML += `
      <tr>
        <td>${t.id}</td>
        <td>${t.dni}</td>
        <td>${t.apellidos}</td>
        <td>${t.nombres}</td>
        <td>${t.genero}</td>
        <td>${String(t.fechanacimiento).split("T")[0]}</td>
        <td>${t.tipocontrato.toUpperCase()}</td>
        <td>
          <button type="button" onclick="eliminarTrabajador(${t.id})" class="btn-sm btn-solid theme-danger">Eliminar</button>
        </td>
      </tr>
    `;
  });
}

// Consulta la API REST para listar los trabajadores.
async function cargarTrabajadores() {
  try {
    const respuesta = await fetch(API);
    const resultado = await respuesta.json();
    dibujarTabla(resultado.data);
  } catch (e) {
    console.error(e);
  }
}

// Elimina un trabajador por su ID.
async function eliminarTrabajador(id) {
  const confirmar = confirm("¿Estas seguro de eliminar este trabajador?");
  if (!confirmar) return;

  try {
    const respuesta = await fetch(`${API}/${id}`, { method: "DELETE" });
    const resultado = await respuesta.json();

    if (!resultado.ok) {
      console.error("No se pudo eliminar el trabajador");
      return;
    }

    cargarTrabajadores();
    alert(resultado.message);
  } catch (e) {
    console.error(e);
  }
}

// Registra un trabajador mediante la API REST.
async function guardarTrabajador() {
  const trabajador = {
    dni: dni.value.trim(),
    apellidos: apellidos.value.trim(),
    nombres: nombres.value.trim(),
    genero: genero.value,
    fechanacimiento: fechaNacimiento.value,
    tipocontrato: tipoContrato.value
  };

  try {
    const respuesta = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(trabajador)
    });
    const resultado = await respuesta.json();

    if (!resultado.ok) {
      console.error("No se pudo registrar el trabajador");
      alert(resultado.message);
      return;
    }

    cargarTrabajadores();
    formTrabajador.reset();
    dni.focus();
  } catch (e) {
    console.error(e);
  }
}

formTrabajador.addEventListener("submit", function (e) {
  e.preventDefault();

  const confirmar = confirm("¿Estas seguro de registrar el trabajador?");
  if (!confirmar) return;

  guardarTrabajador();
});

cargarTrabajadores();
