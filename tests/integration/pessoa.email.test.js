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

describe('POST /pessoas - Validação de e-mail', () => {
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

  const dadosPessoa = {
    nome: 'Alex Silva',
    cpf: '12345678909',
    ativo: true,
    role: 'estudante'
  };

  test.each([
    'alex@gmail.com',
    'alex123@gmail.com',
    'alex.silva@empresa.com.br',
    'alex+teste@gmail.com',
    'alex_silva@gmail.com',
    'alex-silva@gmail.com'
  ])('Deve aceitar o e-mail válido: %s', async (email) => {
    const response = await request(app)
      .post('/pessoas')
      .send({
        ...dadosPessoa,
        email
      });

    expect(response.status).toBe(STATUS.CREATED);
  });

  test.each([
    'alexgmail.com',
    '@gmail.com',
    'alex@',
    'alex@@gmail.com',
    'alex@gmail',
    'alex@gmail.',
    'alex silva@gmail.com',
    ' alex@gmail.com',
    'alex@gmail.com ',
    'alex..silva@gmail.com',
    'alex@-gmail.com',
    '',
    123456789
  ])('Deve rejeitar o e-mail inválido: %s', async (email) => {
    const response = await request(app)
      .post('/pessoas')
      .send({
        ...dadosPessoa,
        email
      });

    expect(response.status).toBe(STATUS.BAD_REQUEST);
  });
});