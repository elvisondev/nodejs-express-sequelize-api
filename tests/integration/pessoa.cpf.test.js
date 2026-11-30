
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

describe('POST /pessoas - Validação de CPF', () => {
  beforeAll(async () => {
    await dataSource.sequelize.sync({ force: true });

    await uniqueEmailCpfMigration.up(
      dataSource.sequelize.getQueryInterface(),
      dataSource.Sequelize
    );
  });

  beforeEach(async () => {
    await dataSource.Pessoa.unscoped().destroy({
      where: {},
      force: true
    });
  });

  afterAll(async () => {
    await dataSource.sequelize.close();
  });

  test('Deve cadastrar uma pessoa com CPF de 11 dígitos numéricos', async () => {
    const response = await request(app).post('/pessoas').send({
      nome: 'Alex Silva',
      email: 'alex.silva@example.com',
      cpf: '12345678909',
      ativo: true,
      role: 'estudante'
    });

    expect(response.status).toBe(STATUS.CREATED);
  });

  test('Deve rejeitar o cadastro de uma pessoa com CPF de 12 dígitos', async () => {
    const response = await request(app).post('/pessoas').send({
      nome: 'Alex Silva',
      email: 'alex.silva@example.com',
      cpf: '123456789091',
      ativo: true,
      role: 'estudante'
    });

    expect(response.status).toBe(STATUS.BAD_REQUEST);
  });

  test('Deve rejeitar o cadastro de uma pessoa com CPF de 10 dígitos', async () => {
    const response = await request(app).post('/pessoas').send({
      nome: 'Alex Silva',
      email: 'alex.silva@example.com',
      cpf: '1234567890',
      ativo: true,
      role: 'estudante'
    });

    expect(response.status).toBe(STATUS.BAD_REQUEST);
  });

  test('Deve rejeitar o cadastro de uma pessoa com CPF contendo letras', async () => {
    const response = await request(app).post('/pessoas').send({
      nome: 'Alex Silva',
      email: 'alex.silva@example.com',
      cpf: '12345678ABC',
      ativo: true,
      role: 'estudante'
    });

    expect(response.status).toBe(STATUS.BAD_REQUEST);
  });

  test('Deve rejeitar o cadastro de uma pessoa com CPF contendo pontuação', async () => {
    const response = await request(app).post('/pessoas').send({
      nome: 'Alex Silva',
      email: 'alex.silva@example.com',
      cpf: '123.456.789-09',
      ativo: true,
      role: 'estudante'
    });

    expect(response.status).toBe(STATUS.BAD_REQUEST);
  });

  test('Deve rejeitar o cadastro de uma pessoa com CPF vazio', async () => {
    const response = await request(app).post('/pessoas').send({
      nome: 'Alex Silva',
      email: 'alex.silva@example.com',
      cpf: '',
      ativo: true,
      role: 'estudante'
    });

    expect(response.status).toBe(STATUS.BAD_REQUEST);
  });

  test('Deve cadastrar uma pessoa com CPF contendo zero à esquerda', async () => {
    const response = await request(app).post('/pessoas').send({
      nome: 'Alex Silva',
      email: 'alex.silva@example.com',
      cpf: '01234567890',
      ativo: true,
      role: 'estudante'
    });

    expect(response.status).toBe(STATUS.CREATED);
  });

  test('Deve rejeitar o cadastro de uma pessoa com CPF do tipo Number', async () => {
    const response = await request(app).post('/pessoas').send({
      nome: 'Alex Silva',
      email: 'alex.silva@example.com',
      cpf: 12345678909,
      ativo: true,
      role: 'estudante'
    });

    expect(response.status).toBe(STATUS.BAD_REQUEST); 
  });
});
