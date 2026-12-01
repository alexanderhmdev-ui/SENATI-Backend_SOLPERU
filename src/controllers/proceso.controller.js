// Logica para administrar procesos electorales e inscribir candidatos.
const { pool } = require('../config/database')

const validarCampos = ({ objetivo = '', periodo = '', fecha = '', hora_inicio = '', hora_fin = '' } = {}) => {
  const errores = []
  if (String(objetivo).trim() === '') errores.push('El objetivo es obligatorio')
  if (String(periodo).trim() === '') errores.push('El periodo es obligatorio')
  if (String(fecha) === '') errores.push('La fecha no es valida')
  if (String(hora_inicio) === '') errores.push('La hora de inicio no es valida')
  if (String(hora_fin) === '') errores.push('La hora de fin no es valida')
  if (hora_inicio && hora_fin && String(hora_inicio) >= String(hora_fin)) errores.push('La hora de fin debe ser posterior a la hora de inicio') 
  return errores
}

// Obtiene los procesos con sus candidatos y propuestas.
const consultarProcesos = async (id = null) => {
  const consulta = `
    SELECT id, objetivo, periodo, fecha, hora_inicio, hora_fin, fecha_creacion,
      (CURDATE() = fecha AND CURTIME() BETWEEN hora_inicio AND hora_fin) AS habilitado
    FROM procesos
    ${id ? 'WHERE id = ?' : ''}
    ORDER BY id
  `
  const [procesos] = id
    ? await pool.execute(consulta, [id])
    : await pool.query(consulta)

  if (procesos.length === 0) return procesos

  const idsProcesos = procesos.map(proceso => proceso.id)
  const [candidatos] = await pool.query(`
    SELECT c.id, c.id_proceso, c.slogan, t.id AS id_trabajador, t.dni,
      t.apellidos, t.nombres, t.tipocontrato
    FROM candidatos c
    JOIN trabajadores t ON t.id = c.id_trabajador
    WHERE c.id_proceso IN (?)
    ORDER BY c.id
  `, [idsProcesos])

  if (candidatos.length > 0) {
    const idsCandidatos = candidatos.map(candidato => candidato.id)
    const [propuestas] = await pool.query(
      'SELECT id, id_candidato, descripcion FROM propuestas WHERE id_candidato IN (?) ORDER BY id',
      [idsCandidatos]
    )

    for (const candidato of candidatos) {
      candidato.propuestas = propuestas.filter(propuesta => propuesta.id_candidato === candidato.id)
    }
  }

  for (const proceso of procesos) {
    proceso.candidatos = candidatos.filter(candidato => candidato.id_proceso === proceso.id)
  }

  return procesos
}

const listarProcesos = async (_req, res) => {
  try {
    const procesos = await consultarProcesos()
    res.status(200).json({ ok: true, total: procesos.length, data: procesos })
  } catch (e) {
    console.error(e)
    res.status(500).json({ ok: false, message: 'Error interno en el servidor' })
  }
}

const obtenerProcesos = async (req, res) => {
  try {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ ok: false, message: 'El id no puede ser negativo o 0' })
    }

    const procesos = await consultarProcesos(id)
    if (procesos.length === 0) {
      return res.status(404).json({ ok: false, message: 'No existe el proceso' })
    }

    res.status(200).json({ ok: true, data: procesos[0] })
  } catch (e) {
    console.error(e)
    res.status(500).json({ ok: false, message: 'Error interno en el servidor' })
  }
}

const crearProcesos = async (req, res) => {
  try {
    const errores = validarCampos(req.body)
    if (errores.length > 0) {
      return res.status(400).json({ ok: false, message: 'Verifique los datos solicitados', errores })
    }

    const { objetivo, periodo, fecha, hora_inicio, hora_fin } = req.body
    const consulta = 'INSERT INTO procesos (objetivo, periodo, fecha, hora_inicio, hora_fin) VALUES (?, ?, ?, ?, ?)'
    const [registro] = await pool.execute(consulta, [objetivo, periodo, fecha, hora_inicio, hora_fin])

    res.status(201).json({ ok: true, id: registro.insertId, message: 'Proceso creado correctamente' })
  } catch (e) {
    console.error(e)
    res.status(500).json({ ok: false, message: 'Error interno en el servidor' })
  }
}

const actualizarProcesos = async (req, res) => {
  try {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ ok: false, message: 'El id no puede ser negativo o 0' })
    }

    const errores = validarCampos(req.body)
    if (errores.length > 0) {
      return res.status(400).json({ ok: false, message: 'Verifique los datos solicitados', errores })
    }

    const [existe] = await pool.execute('SELECT id FROM procesos WHERE id = ?', [id])
    if (existe.length === 0) {
      return res.status(404).json({ ok: false, message: 'No existe el proceso' })
    }

    const { objetivo, periodo, fecha, hora_inicio, hora_fin } = req.body
    const consulta = 'UPDATE procesos SET objetivo = ?, periodo = ?, fecha = ?, hora_inicio = ?, hora_fin = ? WHERE id = ?'
    const [resultado] = await pool.execute(consulta, [objetivo, periodo, fecha, hora_inicio, hora_fin, id])

    res.status(200).json({ ok: true, filasAfectadas: resultado.affectedRows, message: 'Proceso actualizado correctamente' })
  } catch (e) {
    console.error(e)
    res.status(500).json({ ok: false, message: 'Error interno en el servidor' })
  }
}

const eliminarProcesos = async (req, res) => {
  try {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ ok: false, message: 'El id no puede ser negativo o 0' })
    }

    const [resultado] = await pool.execute('DELETE FROM procesos WHERE id = ?', [id])
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ ok: false, message: 'No existe el proceso' })
    }

    res.status(200).json({ ok: true, message: 'Proceso eliminado correctamente' })
  } catch (e) {
    console.error(e)
    res.status(500).json({ ok: false, message: 'Error interno en el servidor' })
  }
}

const inscribirCandidato = async (req, res) => {
  const id = Number(req.params.id)
  const { id_trabajador, slogan, propuestas } = req.body
  const idTrabajador = Number(id_trabajador)
  const propuestasValidas = Array.isArray(propuestas)
  // Filtra las propuestas para asegurar que sean strings y no estén vacías
    ? propuestas.filter(propuesta => typeof propuesta === 'string').map(propuesta => propuesta.trim()).filter(Boolean)
    : []
// Valida que el id del proceso y del trabajador sean enteros positivos, y que haya un slogan y al menos 3 propuestas válidas
  if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(idTrabajador) || idTrabajador <= 0) {
    return res.status(400).json({ ok: false, message: 'El proceso y el trabajador deben tener un id valido' })
  }
  if (String(slogan || '').trim() === '' || propuestasValidas.length < 3) {
    return res.status(400).json({ ok: false, message: 'Se requiere un slogan y al menos 3 propuestas validas' })
  }

  let conexion
  let transaccion = false
  try {
    conexion = await pool.getConnection()
    await conexion.beginTransaction()
    transaccion = true

    // Bloquea el proceso mientras se comprueba el limite de candidatos.
    const [procesos] = await conexion.execute('SELECT id FROM procesos WHERE id = ? FOR UPDATE', [id])
    if (procesos.length === 0) {
      await conexion.rollback()
      transaccion = false
      return res.status(404).json({ ok: false, message: 'No existe el proceso' })
    }
// Bloquea el trabajador mientras se comprueba que no sea candidato en el mismo proceso.
    const [trabajadores] = await conexion.execute('SELECT id FROM trabajadores WHERE id = ?', [idTrabajador])
    if (trabajadores.length === 0) {
      await conexion.rollback()
      transaccion = false
      return res.status(404).json({ ok: false, message: 'No existe el trabajador' })
    }

    const [[{ total }]] = await conexion.query('SELECT COUNT(*) AS total FROM candidatos WHERE id_proceso = ?', [id])
    if (Number(total) >= 5) {
      await conexion.rollback()
      transaccion = false
      return res.status(400).json({ ok: false, message: 'Limite alcanzado: maximo 5 candidatos por proceso' })
    }

    const [registro] = await conexion.execute(
      'INSERT INTO candidatos (id_proceso, id_trabajador, slogan) VALUES (?, ?, ?)',
      [id, idTrabajador, String(slogan).trim()]
    )

    for (const descripcion of propuestasValidas) {
      await conexion.execute('INSERT INTO propuestas (id_candidato, descripcion) VALUES (?, ?)', [registro.insertId, descripcion])
    }

    await conexion.commit()
    transaccion = false
    res.status(201).json({ ok: true, id: registro.insertId, message: 'Candidato y propuestas registrados' })
  } catch (e) {
    console.error(e)
    if (transaccion && conexion) await conexion.rollback()
    if (e.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ ok: false, message: 'Este trabajador ya es candidato en este proceso' })
    }
    res.status(500).json({ ok: false, message: 'Error al inscribir candidato' })
  } finally {
    if (conexion) conexion.release()
  }
}

module.exports = {
  listarProcesos,
  obtenerProcesos,
  crearProcesos,
  actualizarProcesos,
  eliminarProcesos,
  inscribirCandidato
}
