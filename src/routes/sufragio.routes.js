const { Router } = require('express')
const controller = require('../controllers/sufragio.controller')

const router = Router()

router.get('/validar/:id_proceso/:dni', controller.validarSufragio)
router.get('/resultados', controller.listarResultados)
router.post('/', controller.emitirSufragio)

module.exports = router
