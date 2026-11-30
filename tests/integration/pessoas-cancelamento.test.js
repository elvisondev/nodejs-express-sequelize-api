const {
  test,
  expect,
  afterAll,
  describe,
  beforeEach,
  beforeAll
} = require('@jest/globals');
const request = require('supertest');
const app = require('../../src/app.js');
const dataSource = require('../../src/database/models/index.js');
const { STATUS } = require('../../src/utils/http.js');

const uniqueEmailCpfMigration = require('../../src/database/migrations/20261127164206-add-unique-email-cpf.js');

describe('PUT /pessoas/:estudante_id/cancela - Desativação de estudante e cancelamento de matrículas', () => {
  beforeAll(async () => {
    await dataSource.sequelize.sync({ force: true });

    await uniqueEmailCpfMigration.up(
      dataSource.sequelize.getQueryInterface(),
      dataSource.Sequelize
    );
  });

  beforeEach(async () => {
    await dataSource.Matricula.destroy({
      where: {},
      force: true
    });
    await dataSource.Pessoa.unscoped().destroy({
    where: {},
    force: true
  });
  });

  afterAll(async () => {
    await dataSource.sequelize.close();
  });

  test('Deve desativar estudante e cancelar matrícula ativa', async () => {
    const estudante = await dataSource.Pessoa.create({
      nome: 'Alex Silva',
      email: 'alex.silva@example.com',
      cpf: '12345678909',
      ativo: true,
      role: 'estudante'
    });

    const curso = await dataSource.Curso.create({
      titulo: 'Node.js',
      descricao: 'Desenvolvimento Backend',
      data_inicio: '2026-11-30'
    });

    const matricula = await dataSource.Matricula.create({
      estudante_id: estudante.id,
      curso_id: curso.id,
      status: 'matriculado'
    });

    const response = await request(app).put(`/pessoas/${estudante.id}/cancela`);

    expect(response.status).toBe(STATUS.OK);

    const estudanteAtualizado = await dataSource.Pessoa.unscoped().findByPk(
      estudante.id
    );

    const matriculaAtualizada = await dataSource.Matricula.findByPk(
      matricula.id
    );

    expect(estudanteAtualizado.ativo).toBe(false);
    expect(matriculaAtualizada.status).toBe('cancelado');
  });

  test('Deve desativar um estudante sem matrículas', async () => {
    const estudante = await dataSource.Pessoa.create({
      nome: 'Alex Silva',
      email: 'alex.silva@example.com',
      cpf: '12345678909',
      ativo: true,
      role: 'estudante'
    });

    const response = await request(app).put(`/pessoas/${estudante.id}/cancela`);

    expect(response.status).toBe(STATUS.OK);

    const estudanteAtualizado = await dataSource.Pessoa.unscoped().findByPk(
      estudante.id
    );

    expect(estudanteAtualizado.ativo).toBe(false);
  });

  test('Deve desativar um estudante e manter a matrícula já cancelada', async () => {
    const estudante = await dataSource.Pessoa.create({
      nome: 'Alex Silva',
      email: 'alex.silva@example.com',
      cpf: '12345678909',
      ativo: true,
      role: 'estudante'
    });

    const curso = await dataSource.Curso.create({
      titulo: 'Node.js',
      descricao: 'Desenvolvimento Backend',
      data_inicio: '2026-11-30'
    });

    const matricula = await dataSource.Matricula.create({
      estudante_id: estudante.id,
      curso_id: curso.id,
      status: 'cancelado'
    });

    const response = await request(app).put(`/pessoas/${estudante.id}/cancela`);

    expect(response.status).toBe(STATUS.OK);

    const estudanteAtualizado = await dataSource.Pessoa.unscoped().findByPk(
      estudante.id
    );

    const matriculaAtualizada = await dataSource.Matricula.findByPk(
      matricula.id
    );

    expect(estudanteAtualizado.ativo).toBe(false);
    expect(matriculaAtualizada.status).toBe('cancelado');
  });

  test('Deve realizar rollback em caso de falha no cancelamento das matrículas', async () => {
    const estudante = await dataSource.Pessoa.create({
      nome: 'Alex Silva',
      email: 'alex.silva@example.com',
      cpf: '12345678909',
      ativo: true,
      role: 'estudante'
    });

    const curso = await dataSource.Curso.create({
      titulo: 'Node.js',
      descricao: 'Desenvolvimento Backend',
      data_inicio: '2026-11-30'
    });

    const matricula = await dataSource.Matricula.create({
      estudante_id: estudante.id,
      curso_id: curso.id,
      status: 'matriculado'
    });

    // eslint-disable-next-line no-undef
    const falha = jest
      .spyOn(dataSource.Matricula, 'update')
      .mockRejectedValueOnce(new Error('Falha simulada'));

    const response = await request(app).put(`/pessoas/${estudante.id}/cancela`);

    expect(response.status).toBe(STATUS.INTERNAL_SERVER_ERROR);

    const estudanteAtualizado = await dataSource.Pessoa.unscoped().findByPk(
      estudante.id
    );

    const matriculaAtualizada = await dataSource.Matricula.findByPk(
      matricula.id
    );

    expect(estudanteAtualizado.ativo).toBe(true);
    expect(matriculaAtualizada.status).toBe('matriculado');
    expect(falha).toHaveBeenCalled;
  });
});
