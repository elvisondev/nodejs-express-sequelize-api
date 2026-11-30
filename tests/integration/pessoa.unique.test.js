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

describe('POST /pessoas - Unicidade de CPF e e-mail', () => {
  beforeAll(async () => {
    await dataSource.sequelize.sync({ force: true });

    await uniqueEmailCpfMigration.up(
      dataSource.sequelize.getQueryInterface(),
      dataSource.Sequelize
    );
  });

  beforeEach(async () => {
    await dataSource.Pessoa.destroy({
    where: {},
    force: true
  });
  });

  afterAll(async () => {
    await dataSource.sequelize.close();
  });

  test('Deve cadastrar uma pessoa com CPF e e-mail inéditos', async () => {
    const response = await request(app).post('/pessoas').send({
      nome: 'Alex Silva',
      email: 'alex.silva@example.com',
      cpf: '12345678909',
      ativo: true,
      role: 'estudante'
    });

    expect(response.status).toBe(STATUS.CREATED);
  });

  test('Deve rejeitar o cadastro de uma pessoa com CPF duplicado', async () => {
    await dataSource.Pessoa.create({
      nome: 'Alex Silva',
      email: 'alex.silva@example.com',
      cpf: '12345678909',
      ativo: true,
      role: 'estudante'
    });

    const response = await request(app).post('/pessoas').send({
      nome: 'Alex Ferguson',
      email: 'alex.ferguson@example.com',
      cpf: '12345678909',
      ativo: true,
      role: 'docente'
    });

    expect(response.status).toBe(STATUS.CONFLICT);
  });

  test('Deve rejeitar o cadastro de uma pessoa com e-mail duplicado', async () => {
    await dataSource['Pessoa'].create({
      nome: 'Alex Silva',
      email: 'alex.silva@example.com',
      cpf: '12345678909',
      ativo: true,
      role: 'estudante'
    });

    const response = await request(app).post('/pessoas').send({
      nome: 'Alex Ferguson',
      email: 'alex.silva@example.com',
      cpf: '73185260490',
      ativo: true,
      role: 'docente'
    });

    expect(response.status).toBe(STATUS.CONFLICT);
  });
});
