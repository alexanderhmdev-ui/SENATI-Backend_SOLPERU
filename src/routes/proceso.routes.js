const { Router } = require('express')
const controller = require('../controllers/proceso.controller')

const router = Router()

router.get('/', controller.listarProcesos)
router.get('/:id', controller.obtenerProcesos)
router.post('/', controller.crearProcesos)
router.post('/:id/candidatos', controller.inscribirCandidato)
router.put('/:id', controller.actualizarProcesos)
router.delete('/:id', controller.eliminarProcesos)

module.exports = router
