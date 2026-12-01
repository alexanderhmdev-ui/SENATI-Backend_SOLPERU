// Logica para administrar el padron de trabajadores.
const { pool } = require('../config/database')
const CAMPOS = 'id, dni, apellidos, nombres, genero, fechanacimiento, tipocontrato'

const validarCampos = ({ dni = '', apellidos = '', nombres = '', genero = '', fechanacimiento = '', tipocontrato = '' } = {}) => {
  const errores = []

  if (String(dni).trim() === '') errores.push('El DNI es obligatorio')
  if (String(apellidos).trim() === '') errores.push('Los apellidos son obligatorios')
  if (String(nombres).trim() === '') errores.push('Los nombres son obligatorios')
  if (!['M', 'F'].includes(genero)) errores.push('Seleccione un genero valido')
  if (String(fechanacimiento) === '') errores.push('La fecha de nacimiento no es valida')
  if (!['directo', 'tercero'].includes(tipocontrato)) errores.push('Seleccione un tipo de contrato valido')

  return errores
}

const listarTrabajadores = async (_req, res) => {
  try {
    const [trabajadores] = await pool.query(`SELECT ${CAMPOS} FROM trabajadores ORDER BY id DESC`)
    res.status(200).json({ ok: true, total: trabajadores.length, data: trabajadores })
  } catch (e) {
    console.error(e)
    res.status(500).json({ ok: false, message: 'Error interno en el servidor' })
  }
}

const obtenerTrabajadores = async (req, res) => {
  try {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ ok: false, message: 'El id no puede ser negativo o 0' })
    }

    const [registro] = await pool.execute(`SELECT ${CAMPOS} FROM trabajadores WHERE id = ?`, [id])
    if (registro.length === 0) {
      return res.status(404).json({ ok: false, message: 'No existe el trabajador' })
    }

    res.status(200).json({ ok: true, data: registro[0] })
  } catch (e) {
    console.error(e)
    res.status(500).json({ ok: false, message: 'Error interno en el servidor' })
  }
}

const buscarTrabajadoresDni = async (req, res) => {
  try {
    const dni = String(req.params.dni).trim()
    if (dni === '') {
      return res.status(400).json({ ok: false, message: 'El DNI es obligatorio' })
    }

    const [registro] = await pool.execute(`SELECT ${CAMPOS} FROM trabajadores WHERE dni = ?`, [dni])
    if (registro.length === 0) {
      return res.status(404).json({ ok: false, message: 'DNI no encontrado en el padron' })
    }

    res.status(200).json({ ok: true, data: registro[0] })
  } catch (e) {
    console.error(e)
    res.status(500).json({ ok: false, message: 'Error interno en el servidor' })
  }
}

const crearTrabajadores = async (req, res) => {
  try {
    const errores = validarCampos(req.body)
    if (errores.length > 0) {
      return res.status(400).json({ ok: false, message: 'Verifique los datos solicitados', errores })
    }

    const { dni, apellidos, nombres, genero, fechanacimiento, tipocontrato } = req.body
    const consulta = 'INSERT INTO trabajadores (dni, apellidos, nombres, genero, fechanacimiento, tipocontrato) VALUES (?, ?, ?, ?, ?, ?)'
    const [registro] = await pool.execute(consulta, [dni, apellidos, nombres, genero, fechanacimiento, tipocontrato])

    res.status(201).json({ ok: true, id: registro.insertId, message: 'Trabajador registrado correctamente' })
  } catch (e) {
    console.error(e)
    if (e.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ ok: false, message: 'El DNI ya existe en el padron' })
    }
    res.status(500).json({ ok: false, message: 'Error interno en el servidor' })
  }
}

const actualizarTrabajadores = async (req, res) => {
  try {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ ok: false, message: 'El id no puede ser negativo o 0' })
    }

    const errores = validarCampos(req.body)
    if (errores.length > 0) {
      return res.status(400).json({ ok: false, message: 'Verifique los datos solicitados', errores })
    }

    const [existe] = await pool.execute('SELECT id FROM trabajadores WHERE id = ?', [id])
    if (existe.length === 0) {
      return res.status(404).json({ ok: false, message: 'No existe el trabajador' })
    }

    const { dni, apellidos, nombres, genero, fechanacimiento, tipocontrato } = req.body
    const consulta = 'UPDATE trabajadores SET dni = ?, apellidos = ?, nombres = ?, genero = ?, fechanacimiento = ?, tipocontrato = ? WHERE id = ?'
    const [resultado] = await pool.execute(consulta, [dni, apellidos, nombres, genero, fechanacimiento, tipocontrato, id])

    res.status(200).json({ ok: true, filasAfectadas: resultado.affectedRows, message: 'Trabajador actualizado correctamente' })
  } catch (e) {
    console.error(e)
    if (e.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ ok: false, message: 'El DNI ya existe en el padron' })
    }
    res.status(500).json({ ok: false, message: 'Error interno en el servidor' })
  }
}

const eliminarTrabajadores = async (req, res) => {
  try {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ ok: false, message: 'El id no puede ser negativo o 0' })
    }

    const [resultado] = await pool.execute('DELETE FROM trabajadores WHERE id = ?', [id])
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ ok: false, message: 'El id no existe' })
    }

    res.status(200).json({ ok: true, message: 'Trabajador eliminado' })
  } catch (e) {
    console.error(e)
    res.status(500).json({ ok: false, message: 'Error interno en el servidor' })
  }
}

module.exports = {
  listarTrabajadores,
  obtenerTrabajadores,
  buscarTrabajadoresDni,
  crearTrabajadores,
  actualizarTrabajadores,
  eliminarTrabajadores
}
