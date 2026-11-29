const Controllers = require('./BaseController.js');
const PessoaService = require('../services/PessoaServices.js');
const ErrorBadRequest = require('../error/BadRequest.js');
const RoleService = require('../services/RoleServices.js')
const ErrorNotFound = require('../error/NotFound.js');
const console = require('console');
const { STATUS } = require('../utils/http.js');

const pessoaServices = new PessoaService();
const roleService = new RoleService()

class PessoaController extends Controllers {
  constructor() {
    super(pessoaServices);
  }

  async getEnrollments(req, res) {
    const { estudante_id } = req.params;

    try {
      const listEnrollments = await pessoaServices.getStudentEnrollments(
        Number(estudante_id)
      );
      if (!listEnrollments) {
        return res
          .status(STATUS.NOT_FOUND)
          .json({ message: 'Estundante não encontrado na base de dados' });
      }
      return res.status(STATUS.OK).json(listEnrollments);
    } catch (error) {
      console.error(error);
      return res
        .status(STATUS.INTERNAL_SERVER_ERROR)
        .json({ message: 'Error interno do servidor' });
    }
  }

  async getAllEnrollments(req, res) {
    const { estudante_id } = req.params;

    try {
      const listEnrollments = await pessoaServices.getAllStudentEnrollments(
        Number(estudante_id)
      );
      if (!listEnrollments) {
        return res
          .status(STATUS.NOT_FOUND)
          .json({ message: 'Estundante não encontrado na base de dados' });
      }
      return res.status(STATUS.OK).json(listEnrollments);
    } catch (error) {
      console.error(error);
      return res
        .status(STATUS.INTERNAL_SERVER_ERROR)
        .json({ message: 'Error interno do servidor' });
    }
  }

  async getAllPeople(req, res) {
    try {
      const listPerson = await pessoaServices.getAllRecordsScope();
      res.status(STATUS.OK).json(listPerson);
    } catch (error) {
      console.error(error);
      return res
        .status(STATUS.INTERNAL_SERVER_ERROR)
        .json({ message: 'Error interno do servidor' });
    }
  }

  async getPeopleByRole(req, res, next) {
    const role_id = Number(req.query.role_id);

    try {
      if (!Number.isInteger(role_id) || role_id <= 0 ) {
        return next(new ErrorBadRequest('O role_id deve ser um número inteiro positivo'))
      }

      const verifyRoleID = await roleService.findRecordById(role_id)
      if(verifyRoleID === null){
        return next(new ErrorNotFound('Cargo não encontrado para o ID informado.'))
      }

      const role = await pessoaServices.findAllByRole(role_id);
      res.status(STATUS.OK).json(role);
    } catch (error) {
      console.error(error);
      next(error)
    }
  }

  async deactivateStudent(req, res) {
    const { estudante_id } = req.params;

    try {
      await pessoaServices.cancelStudentAndEnrollments(
        Number(estudante_id)
      );
      res
        .status(STATUS.OK)
        .json({
          message: `Matriculas ref. estundante ${estudante_id} canceladas`
        });
    } catch (error) {
      console.error(error);
      return res
        .status(STATUS.INTERNAL_SERVER_ERROR)
        .json({ message: 'Error interno do servidor' });
    }
  }
}

module.exports = PessoaController;
