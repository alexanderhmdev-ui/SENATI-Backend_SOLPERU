const { Router } = require('express')
const controller = require('../controllers/trabajador.controller')

const router = Router()

router.get('/', controller.listarTrabajadores)
router.get('/dni/:dni', controller.buscarTrabajadoresDni)
router.get('/:id', controller.obtenerTrabajadores)
router.post('/', controller.crearTrabajadores)
router.put('/:id', controller.actualizarTrabajadores)
router.delete('/:id', controller.eliminarTrabajadores)

module.exports = router
