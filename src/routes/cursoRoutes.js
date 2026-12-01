const { Router } = require('express');
const CursoController = require('../controllers/CursoController.js');

const cursoController = new CursoController();

const router = Router();

router.get('/cursos', (req, res, next) => cursoController.getCourse(req, res, next)); // * Listas todos os cursos com dataIn/DataFn ambos ou não
router.get('/cursos/:id', (req, res, next) => cursoController.getById(req, res, next)); // * Buscar por ID
router.post('/cursos/', (req, res, next) => cursoController.create(req, res, next)); // * 	Criar
router.put('/cursos/:id', (req, res, next) => cursoController.update(req, res, next)); // * Atualizar
router.delete('/cursos/:id', (req, res, next) => cursoController.delete(req, res, next)); // * Excluir



module.exports = router;
