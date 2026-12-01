const Controllers = require('./BaseController.js');
const MatriculaService = require('../services/MatriculaServices.js');
const dataSource = require('../database/models');
const { STATUS } = require('../utils/http.js');
const Sequelize = require('sequelize');
const ErrorBadRequest = require('../error/BadRequest.js');

const matriculaServices = new MatriculaService();

class MatriculaController extends Controllers {
  constructor() {
    super(matriculaServices);
  }

  async getEnrollmentsStudent(req, res) {
    const { estudante_id } = req.params;
    try {
      const enrollmentsByStudent =
        await this.entidadeServices.findAndCountRecords({
          where: {
            estudante_id: Number(estudante_id),
            status: 'matriculado'
          },
          limit: 2,
          order: [['id', 'ASC']]
        });
      return res.status(STATUS.OK).json(enrollmentsByStudent);
    } catch (error) {
      console.error(error);
      return res
        .status(STATUS.INTERNAL_SERVER_ERROR)
        .json({ message: 'Erro interno do servidor' });
    }
  }

  async getAllCourseFull(req, res, next) {
    try {
      const cursosLotados = await matriculaServices.findAndCountRecords({
        where: {
          status: 'matriculado'
        },
        attributes: ['curso_id'],
        include: [
          {
            model: dataSource.Curso,
            attributes: ['capacidade']
          }
        ],
        group: ['curso_id'],
        having: Sequelize.literal(`count(curso_id) >= Curso.capacidade`)
      });
      return res.status(STATUS.OK).json(cursosLotados.count); // * .count so traz os agrupamento
    } catch (error) {
      console.error(error);
      next(error);
    }
  }

  async createEnrollment(req, res, next) {
    const estudanteIdParams = Number(req.params.estudante_id);
    const estudanteIdBody = req.body.estudante_id;

    if (!Number.isInteger(estudanteIdParams) || estudanteIdParams <= 0) {
      return next(
        new ErrorBadRequest(
          'O ID do estudante deve ser um número inteiro positivo.'
        )
      );
    }

    if (
      estudanteIdBody !== undefined && Number(estudanteIdBody) !== estudanteIdParams ) {
      return next(new ErrorBadRequest('O ID do estudante informado no body não corresponde ao ID da URL.'));
    }

    req.body.estudante_id  = estudanteIdParams

    return super.create(req, res, next);
  }
}

module.exports = MatriculaController;
