const { UniqueConstraintError, ValidationError } = require('sequelize')
const console = require('console');
const { STATUS } = require('../utils/http.js');
const convertIDs = require('../utils/helperfunction.js');
const ErrorBadRequest = require('../error/BadRequest.js');
const ErrorConflict = require('../error/Conflict.js');


class Controllers {
  constructor(entidadeServices) {
    this.entidadeServices = entidadeServices;
  }

  async getAll(req, res) {
    try {
      const listaRegistros = await this.entidadeServices.findAllRecords();
      return res.status(STATUS.OK).json(listaRegistros);
    } catch (error) {
      console.error(error);
      return res
        .status(STATUS.INTERNAL_SERVER_ERROR)
        .json({ message: 'Erro interno do servidor' });
    }
  }

  async getById(req, res) {
    const { id } = req.params;
    try {
      const IDbuscado = await this.entidadeServices.findRecordById(Number(id));

      if (!IDbuscado) {
        return res
          .status(STATUS.NOT_FOUND)
          .json({ message: 'Id não encontrado' });
      }
      return res.status(STATUS.OK).json(IDbuscado);
    } catch (error) {
      console.error(error);
      return res
        .status(STATUS.INTERNAL_SERVER_ERROR)
        .json({ message: 'Erro interno do servidor' });
    }
  }

  async getOne(req, res) {
    const { ...params } = req.params;
    const where = convertIDs(params);

    try {
      const oneID = await this.entidadeServices.findRecord(where);

      if (!oneID) {
        return res
          .status(STATUS.NOT_FOUND)
          .json({ message: 'Busca não retornou nada' });
      }
      return res.status(STATUS.OK).json(oneID);
    } catch (error) {
      console.error(error);
      return res
        .status(STATUS.INTERNAL_SERVER_ERROR)
        .json({ message: 'Erro interno do servidor' });
    }
  }

  async create(req, res, next) {
    const createUser = req.body;

    try {
      const createnewRecord =
        await this.entidadeServices.createRecord(createUser);

      return res.status(STATUS.CREATED).json({
        message: 'Registro criado com sucesso',
        data: createnewRecord
      });
    } catch (error) {

      if(error instanceof  UniqueConstraintError){
        const field = error.errors[0].path
        return next(new ErrorConflict(`O valor informado para o campo '${field}' já está cadastrado.`))
      }

      if(error instanceof  ValidationError){
        return next(new ErrorBadRequest('Os dados informados são inválidos. Verifique os campos e tente novamente.'))
      }

      console.error(error);
      next(error);
    }
  }

  async update(req, res) {
    const { ...params } = req.params;
    const dadosAtualizado = req.body;
    const where = convertIDs(params);
    try {
      const foiAtualizado = await this.entidadeServices.updateRecord(
        dadosAtualizado,
        where
      );

      if (!foiAtualizado) {
        return res
          .status(STATUS.NOT_FOUND)
          .json({ message: `Registro não encontrado para atualização` });
      }
      return res.status(STATUS.OK).json({ message: `Atualizado com sucesso` });
    } catch (error) {
      console.error(error);
      return res
        .status(STATUS.INTERNAL_SERVER_ERROR)
        .json({ message: 'Erro interno do servidor' });
    }
  }

  async delete(req, res) {
    const { id } = req.params;

    try {
      const deleteUser = await this.entidadeServices.deleteRecord(Number(id));

      if (!deleteUser) {
        return res
          .status(STATUS.NOT_FOUND)
          .json({ message: 'User não encontrado para exclusão' });
      }

      return res
        .status(STATUS.OK)
        .json({ message: 'User deletado com suscesso' });
    } catch (error) {
      console.error(error);
      return res
        .status(STATUS.INTERNAL_SERVER_ERROR)
        .json({ message: 'Erro interno do servidor' });
    }
  }
}

module.exports = Controllers;
