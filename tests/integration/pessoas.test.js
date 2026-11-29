const {
  test,
  expect,
  beforeAll,
  afterAll,
  describe
} = require('@jest/globals');
const request = require('supertest');
const app = require('../../src/app.js');
const dataSource = require('../../src/database/models');
const { STATUS } = require('../../src/utils/http.js');

describe('Testes de integração das rotas de pessoas', () => {
  let docente;
  let estudante;
  let cargoSemPessoas;
  beforeAll(async () => {
    await dataSource.sequelize.sync();

    docente = await dataSource['Role'].create({
      nome: 'docente'
    });

    estudante = await dataSource['Role'].create({
      nome: 'estudante'
    });

    cargoSemPessoas = await dataSource['Role'].create({
      nome: 'administrador'
    });

    await dataSource['Pessoa'].bulkCreate([
      {
        nome: 'Professor Teste',
        email: 'professor@example.com',
        cpf: '52998224725',
        ativo: true,
        role: 'docente',
        role_id: docente.id
      },
      {
        nome: 'Estudante Teste',
        email: 'estudante@example.com',
        cpf: '11144477735',
        ativo: true,
        role: 'estudante',
        role_id: estudante.id
      }
    ]);
  });

  afterAll(async () => {
    await dataSource.sequelize.close();
  });

  test('Deve atualizar uma pessoa existente e retornar os dados atualizados', async () => {
    const pessoa = await dataSource['Pessoa'].create({
      nome: 'Alex Silva',
      email: 'alex.silva@example.com',
      cpf: '12345678909',
      ativo: true,
      role: 'estudante'
    });

    const response = await request(app).put(`/pessoas/${pessoa.id}`).send({
      nome: 'Alex Sandro'
    });

    const pessoaAtualizada = await request(app).get(`/pessoas/${pessoa.id}`);

    expect(pessoaAtualizada.status).toBe(STATUS.OK);
    expect(response.status).toBe(STATUS.OK);
    expect(pessoaAtualizada.body.nome).toBe('Alex Sandro');
  });

  test('Deve retornar 404 ao tentar atualizar uma pessoa inexistente', async () => {
    const idInesxistente = 999;

    const response = await request(app).put(`/pessoas/${idInesxistente}`).send({
      nome: 'Alex Sandro Fereira'
    });

    expect(response.status).toBe(STATUS.NOT_FOUND);
  });

  test('Deve retornar todas as pessoas com o cargo docente', async () => {
    const response = await request(app).get(
      `/pessoas/roles?role_id=${docente.id}`
    );

    expect(response.status).toBe(STATUS.OK);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].role_id).toBe(docente.id);
  });

  test('Deve retornar todas as pessoas com o cargo estudante', async () => {
    const response = await request(app).get(
      `/pessoas/roles?role_id=${estudante.id}`
    );

    expect(response.status).toBe(STATUS.OK);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].role_id).toBe(estudante.id);
  });

  test('Deve retornar um array vazio quando o cargo não possui pessoas vinculadas', async () => {
    const response = await request(app).get(
      `/pessoas/roles?role_id=${cargoSemPessoas.id}`
    );

    expect(response.status).toBe(STATUS.OK);
    expect(response.body).toEqual([]);
  });

  test('Deve retornar 404 ao buscar um cargo inexistente', async () => {
    const response = await request(app).get('/pessoas/roles?role_id=999');

    expect(response.status).toBe(STATUS.NOT_FOUND);
    expect(response.body.message).toBe(
      'Cargo não encontrado para o ID informado.'
    );
  });

  test('Deve retornar 400 ao informar letras no role_id', async () => {
    const response = await request(app).get('/pessoas/roles?role_id=abc');

    expect(response.status).toBe(STATUS.BAD_REQUEST);
  });

  test('Deve retornar 400 ao não informar o role_id', async () => {
    const response = await request(app).get('/pessoas/roles');

    expect(response.status).toBe(STATUS.BAD_REQUEST);
  });

  test('Deve retornar 400 ao informar um role_id vazio', async () => {
    const response = await request(app).get('/pessoas/roles?role_id=');

    expect(response.status).toBe(STATUS.BAD_REQUEST);
  });

  test('Deve retornar 400 ao informar zero como role_id', async () => {
    const response = await request(app).get('/pessoas/roles?role_id=0');

    expect(response.status).toBe(STATUS.BAD_REQUEST);
  });

  test('Deve retornar 400 ao informar um role_id negativo', async () => {
    const response = await request(app).get('/pessoas/roles?role_id=-1');

    expect(response.status).toBe(STATUS.BAD_REQUEST);
  });

  test('Deve retornar 400 ao informar um role_id decimal', async () => {
    const response = await request(app).get('/pessoas/roles?role_id=1.5');

    expect(response.status).toBe(STATUS.BAD_REQUEST);
  });
});
