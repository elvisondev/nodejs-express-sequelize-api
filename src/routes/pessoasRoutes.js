const { Router } = require('express');
const PessoaController = require('../controllers/PessoaController.js');
const MatriculaController = require('../controllers/MatriculaController.js');

const pessoaController = new PessoaController();
const matriculaController = new MatriculaController();

const router = Router();

router.get('/pessoas', (req, res, next) => pessoaController.getAll(req, res, next)); // * Listas todos
router.get('/pessoas/roles', (req, res, next) => pessoaController.getPeopleByRole(req, res, next)); // * Lista todos por escopo / estudante/ docente

router.get('/pessoas/todos', (req, res, next) => pessoaController.getAllPeople(req, res, next)); // * Listas todos / escopo

router.get('/pessoas/:id', (req, res, next) => pessoaController.getById(req, res, next)); // * Buscar por ID
router.post('/pessoas/', (req, res, next) => pessoaController.create(req, res, next)); // * 	Criar
router.put('/pessoas/:id', (req, res, next) => pessoaController.update(req, res, next)); // * Atualizar
router.put('/pessoas/:estudante_id/cancela', (req, res, next) => pessoaController.deactivateStudent(req, res, next)) // * Cancela todas as matriculas de aluno que foi cancelado
router.delete('/pessoas/:id', (req, res, next) => pessoaController.delete(req, res, next)); // * Excluir

router.get('/pessoas/:estudante_id/matriculas', (req, res, next) => pessoaController.getEnrollments(req, res, next)); // * Pega a associação do AS aulasmatriculadas ativas
router.get('/pessoas/:estudante_id/matriculas/todos', (req, res, next) => pessoaController.getAllEnrollments(req, res, next)); // * Assosciaão do AS todasMatriculas canceladas
router.get('/pessoas/:estudante_id/matriculas/confirmadas', (req, res, next) => matriculaController.getEnrollmentsStudent(req, res, next)) // * Pega matriculas confirmadas
router.get('/pessoas/matriculas/lotadas', (req, res, next) => matriculaController.getAllCourseFull(req, res, next)) // * Pega cursos lotados
router.get('/pessoas/:estudante_id/matriculas/:id', (req, res, next) => matriculaController.getOne(req, res, next)); // * Busca por apenas matricula e id ou qualquer params
router.post('/pessoas/:estudante_id/matriculas', (req, res, next) => matriculaController.createEnrollment(req, res, next)); // * 	Criar pessoas e matricualas

router.put('/pessoas/:estudante_id/matriculas/:id', (req, res, next) => matriculaController.update(req, res, next)); // * Atualiza matriculas
router.delete('/pessoas/:estudante_id/matriculas/:id', (req, res, next) => matriculaController.delete(req, res, next)); // * Deleta matriculas




module.exports = router;
