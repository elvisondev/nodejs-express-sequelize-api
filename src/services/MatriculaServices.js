const Service = require('./BaseService.js');
const ErrorNotFound = require('../error/NotFound.js');
const dataSource = require('../database/models');
class MatriculaService extends Service {
  constructor() {
    super('Matricula');
  }

  async createRecord(newMatricula) {
    const estudante = await dataSource.Pessoa.findByPk(
      newMatricula.estudante_id
    );

    const curso = await dataSource.Curso.findByPk(newMatricula.curso_id);

    if (!estudante) {
      throw new ErrorNotFound('Estudante não encontrado');
    }
    if (!curso) {
      throw new ErrorNotFound('Curso não encontrado');
    }

    const matricula = await super.createRecord(newMatricula);
    return matricula;
  }
}

module.exports = MatriculaService;
