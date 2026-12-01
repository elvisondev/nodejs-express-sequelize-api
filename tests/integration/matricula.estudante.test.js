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
let estudantes;

describe('POST /Validação do estudante na matrícula - Testes de integração', () => {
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

    await dataSource.Curso.destroy({
      where: {},
      force: true
    });

    await dataSource.Pessoa.unscoped().destroy({
      where: {},
      force: true
    });

    estudantes = await dataSource.Pessoa.bulkCreate([
      {
        nome: 'Lucas Almeida',
        email: 'lucas@teste.com',
        cpf: '12345678901',
        ativo: true,
        role: 'estudante'
      },
      {
        nome: 'Pedro Silva',
        email: 'pedro@teste.com',
        cpf: '12345678902',
        ativo: true,
        role: 'estudante'
      },
      {
        nome: 'Ana Souza',
        email: 'ana@teste.com',
        cpf: '12345678903',
        ativo: true,
        role: 'estudante'
      },
      {
        nome: 'Mariana Costa',
        email: 'mariana@teste.com',
        cpf: '12345678904',
        ativo: true,
        role: 'estudante'
      },
      {
        nome: 'Gabriel Santos',
        email: 'gabriel@teste.com',
        cpf: '12345678905',
        ativo: true,
        role: 'estudante'
      },
      {
        nome: 'Julia Oliveira',
        email: 'julia@teste.com',
        cpf: '12345678906',
        ativo: true,
        role: 'estudante'
      },
      {
        nome: 'Rafael Lima',
        email: 'rafael@teste.com',
        cpf: '12345678907',
        ativo: true,
        role: 'estudante'
      },
      {
        nome: 'Beatriz Ferreira',
        email: 'beatriz@teste.com',
        cpf: '12345678908',
        ativo: true,
        role: 'estudante'
      }
    ]);
  });

  afterAll(async () => {
    await dataSource.sequelize.close();
  });

  test('Deve permitir matrícula quando os IDs da URL e do body forem iguais', async () => {
    const curso = await dataSource.Curso.create({
      titulo: 'Curso A',
      data_inicio: '2026-05-20',
      capacidade: 8
    });
    const response = await request(app)
      .post(`/pessoas/${estudantes[0].id}/matriculas/`)
      .send({
        estudante_id: estudantes[0].id,
        curso_id: curso.id,
        status: 'matriculado'
      });

    expect(response.status).toBe(STATUS.CREATED);
    expect(response.body.data.estudante_id).toBe(estudantes[0].id);
  });

  test('Deve rejeitar matrícula quando os IDs da URL e do body forem diferentes', async () => {
    const curso = await dataSource.Curso.create({
      titulo: 'Curso A',
      data_inicio: '2026-05-20',
      capacidade: 8
    });
    const response = await request(app)
      .post(`/pessoas/${estudantes[0].id}/matriculas/`)
      .send({
        estudante_id: estudantes[1].id,
        curso_id: curso.id,
        status: 'matriculado'
      });

    expect(response.status).toBe(STATUS.BAD_REQUEST);
  });

  test('Deve rejeitar matrícula de estudante inexistente', async () => {
    const curso = await dataSource.Curso.create({
      titulo: 'Curso A',
      data_inicio: '2026-05-20',
      capacidade: 8
    });
    const response = await request(app).post(`/pessoas/9999/matriculas/`).send({
      estudante_id: 9999,
      curso_id: curso.id,
      status: 'matriculado'
    });

    expect(response.status).toBe(STATUS.NOT_FOUND);
  });

  test('Deve permitir matrícula sem estudante_id no body', async () => {
    const curso = await dataSource.Curso.create({
      titulo: 'Curso A',
      data_inicio: '2026-05-20',
      capacidade: 8
    });
    const response = await request(app)
      .post(`/pessoas/${estudantes[0].id}/matriculas/`)
      .send({
        curso_id: curso.id,
        status: 'matriculado'
      });

    expect(response.status).toBe(STATUS.CREATED);
    expect(response.body.data.estudante_id).toBe(estudantes[0].id);
  });
});
