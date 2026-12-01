// Logica para validar electores, registrar votos y consultar resultados.
const { pool } = require('../config/database')

const validarSufragio = async (req, res) => {
  try {
    const idProceso = Number(req.params.id_proceso)
    const dni = String(req.params.dni).trim()
    if (!Number.isInteger(idProceso) || idProceso <= 0 || dni === '') {
      return res.status(400).json({ ok: false, message: 'Verifique el id del proceso y el DNI' })
    }

    const [procesos] = await pool.execute(`
      SELECT id, objetivo, periodo, fecha, hora_inicio, hora_fin,
        (CURDATE() = fecha AND CURTIME() BETWEEN hora_inicio AND hora_fin) AS habilitado
      FROM procesos WHERE id = ?
    `, [idProceso])

    if (procesos.length === 0) {
      return res.status(404).json({ ok: false, message: 'Proceso de eleccion no encontrado' })
    }
    if (!procesos[0].habilitado) {
      return res.status(403).json({
        ok: false,
        message: 'Este proceso se encuentra inhabilitado o fuera de su horario permitido'
      })
    }

    const [trabajadores] = await pool.execute(
      'SELECT id, dni, apellidos, nombres, genero, fechanacimiento, tipocontrato FROM trabajadores WHERE dni = ?',
      [dni]
    )
    if (trabajadores.length === 0) {
      return res.status(404).json({ ok: false, message: 'El DNI no pertenece al personal registrado' })
    }

    const trabajador = trabajadores[0]
    const [votos] = await pool.execute(
      'SELECT id FROM sufragios WHERE id_proceso = ? AND id_trabajador = ?',
      [idProceso, trabajador.id]
    )
    if (votos.length > 0) {
      return res.status(409).json({
        ok: false,
        message: `El trabajador ${trabajador.nombres} ${trabajador.apellidos} ya emitio su voto`
      })
    }

    const [candidatos] = await pool.execute(`
      SELECT c.id, c.slogan, t.apellidos, t.nombres
      FROM candidatos c
      JOIN trabajadores t ON t.id = c.id_trabajador
      WHERE c.id_proceso = ? ORDER BY c.id
    `, [idProceso])

    res.status(200).json({
      ok: true,
      data: { habilitado: true, trabajador, proceso: procesos[0], candidatos }
    })
  } catch (e) {
    console.error(e)
    res.status(500).json({ ok: false, message: 'Error en la validacion del sufragio' })
  }
}

const emitirSufragio = async (req, res) => {
  try {
    const idProceso = Number(req.body.id_proceso)
    const idTrabajador = Number(req.body.id_trabajador)
    const idCandidato = Number(req.body.id_candidato)

    if (![idProceso, idTrabajador, idCandidato].every(id => Number.isInteger(id) && id > 0)) {
      return res.status(400).json({ ok: false, message: 'Datos incompletos para registrar el voto' })
    }

    const [procesos] = await pool.execute(
      'SELECT (CURDATE() = fecha AND CURTIME() BETWEEN hora_inicio AND hora_fin) AS habilitado FROM procesos WHERE id = ?',
      [idProceso]
    )
    if (procesos.length === 0 || !procesos[0].habilitado) {
      return res.status(403).json({ ok: false, message: 'El proceso de eleccion no esta habilitado actualmente' })
    }

    const [trabajadores] = await pool.execute('SELECT id FROM trabajadores WHERE id = ?', [idTrabajador])
    if (trabajadores.length === 0) {
      return res.status(404).json({ ok: false, message: 'No existe el trabajador' })
    }

    const [candidatos] = await pool.execute(
      'SELECT id FROM candidatos WHERE id = ? AND id_proceso = ?',
      [idCandidato, idProceso]
    )
    if (candidatos.length === 0) {
      return res.status(400).json({ ok: false, message: 'El candidato no pertenece a este proceso electoral' })
    }

    await pool.execute(
      'INSERT INTO sufragios (id_proceso, id_trabajador, id_candidato) VALUES (?, ?, ?)',
      [idProceso, idTrabajador, idCandidato]
    )

    res.status(201).json({ ok: true, message: 'Sufragio registrado exitosamente' })
  } catch (e) {
    console.error(e)
    if (e.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ ok: false, message: 'El trabajador ya sufrago en este proceso' })
    }
    res.status(500).json({ ok: false, message: 'Error al registrar el voto' })
  }
}

const listarResultados = async (_req, res) => {
  try {
    const [resultados] = await pool.query(`
      SELECT p.id AS id_proceso, p.objetivo, p.periodo, p.fecha, p.hora_inicio, p.hora_fin,
        (CURDATE() = p.fecha AND CURTIME() BETWEEN p.hora_inicio AND p.hora_fin) AS habilitado,
        c.id AS id_candidato, CONCAT(t.nombres, ' ', t.apellidos) AS candidato,
        c.slogan, COUNT(s.id) AS total_votos
      FROM procesos p
      JOIN candidatos c ON c.id_proceso = p.id
      JOIN trabajadores t ON t.id = c.id_trabajador
      LEFT JOIN sufragios s ON s.id_candidato = c.id
      GROUP BY p.id, p.objetivo, p.periodo, p.fecha, p.hora_inicio, p.hora_fin,
        c.id, c.slogan, t.id, t.nombres, t.apellidos
      ORDER BY p.id, total_votos DESC
    `)

    res.status(200).json({ ok: true, total: resultados.length, data: resultados })
  } catch (e) {
    console.error(e)
    res.status(500).json({ ok: false, message: 'Error al obtener resultados' })
  }
}

module.exports = {
  validarSufragio,
  emitirSufragio,
  listarResultados
}
