// Centraliza las rutas de cada modulo de la API.
const { Router } = require('express')
const trabajadorRoutes = require('./trabajador.routes')
const procesoRoutes = require('./proceso.routes')
const sufragioRoutes = require('./sufragio.routes')

const router = Router()

router.use('/trabajadores', trabajadorRoutes)
router.use('/procesos', procesoRoutes)
router.use('/sufragios', sufragioRoutes)

module.exports = router
