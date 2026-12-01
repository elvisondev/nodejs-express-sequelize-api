const { Router } = require('express');
const CategoriaController = require('../controllers/CategoriaController.js');

const categoriaController = new CategoriaController();

const router = Router();

router.get('/categorias', (req, res, next) => categoriaController.getAll(req, res, next)); // * Listas todos
router.get('/categorias/:id', (req, res, next) => categoriaController.getById(req, res, next)); // * Buscar por ID
router.post('/categorias/', (req, res, next) => categoriaController.create(req, res, next)); // * 	Criar
router.put('/categorias/:id', (req, res, next) => categoriaController.update(req, res, next)); // * Atualizar
router.delete('/categorias/:id', (req, res, next) => categoriaController.delete(req, res, next)); // * Excluir



module.exports = router;
