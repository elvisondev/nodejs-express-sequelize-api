const console = require('console');
const { STATUS } = require('../utils/http.js');
const convertIDs = require('../utils/helperfunction.js');
const ErrorNotFound = require('../error/NotFound.js');

class Controllers {
  constructor(entidadeServices) {
    this.entidadeServices = entidadeServices;
  }

  async getAll(req, res, next) {
    try {
      const listaRegistros = await this.entidadeServices.findAllRecords();
      return res.status(STATUS.OK).json(listaRegistros);
    } catch (error) {
      console.error(error);
      next(error);
    }
  }

  async getById(req, res, next) {
    const { id } = req.params;
    try {
      const IDbuscado = await this.entidadeServices.findRecordById(Number(id));

      if (!IDbuscado) {
        return next(new ErrorNotFound('Id não encontrado'));
      }
      return res.status(STATUS.OK).json(IDbuscado);
    } catch (error) {
      console.error(error);
      next(error);
    }
  }

  async getOne(req, res, next) {
    const { ...params } = req.params;
    const where = convertIDs(params);

    try {
      const oneID = await this.entidadeServices.findRecord(where);

      if (!oneID) {
        return next(new ErrorNotFound('Busca não retornou nada'));
      }
      return res.status(STATUS.OK).json(oneID);
    } catch (error) {
      console.error(error);
      next(error);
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
      console.error(error);
      return next(error);
    }
  }

  async update(req, res, next) {
    const { ...params } = req.params;
    const dadosAtualizado = req.body;
    const where = convertIDs(params);
    try {
      const foiAtualizado = await this.entidadeServices.updateRecord(
        dadosAtualizado,
        where
      );

      if (!foiAtualizado) {
        return next(
          new ErrorNotFound('Registro não encontrado para atualização')
        );
      }
      return res.status(STATUS.OK).json({ message: `Atualizado com sucesso` });
    } catch (error) {
      return next(error);
    }
  }

  async delete(req, res, next) {
    const { id } = req.params;

    try {
      const deleteUser = await this.entidadeServices.deleteRecord(Number(id));

      if (!deleteUser) {
        return next(new ErrorNotFound('User não encontrado para exclusão'));
      }

      return res
        .status(STATUS.OK)
        .json({ message: 'User deletado com suscesso' });
    } catch (error) {
      console.error(error);
      next(error);
    }
  }
}

module.exports = Controllers;
