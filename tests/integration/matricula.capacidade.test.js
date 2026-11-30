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

describe('GET /Consulta de cursos lotados - Testes de integração', () => {
  test('Não deve retornar curso sem matrículas', async () => {
    await dataSource.Curso.create({
      titulo: 'Curso A',
      data_inicio: '2026-05-20',
      capacidade: 8
    });

    const response = await request(app).get('/pessoas/matriculas/lotadas');

    expect(response.status).toBe(STATUS.OK);
    expect(response.body).toEqual([]);
  });

  test('Não deve retornar curso abaixo da capacidade', async () => {
    const curso = await dataSource.Curso.create({
      titulo: 'Curso A',
      data_inicio: '2026-05-20',
      capacidade: 8
    });

    await dataSource.Matricula.bulkCreate([
      {
        estudante_id: estudantes[0].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[1].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[2].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[3].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[4].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[5].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[6].id,
        curso_id: curso.id,
        status: 'matriculado'
      }
    ]);

    const response = await request(app).get('/pessoas/matriculas/lotadas');

    expect(response.status).toBe(STATUS.OK);
    expect(response.body).toEqual([]);
  });

  test('Deve retornar curso com capacidade atingida', async () => {
    const curso = await dataSource.Curso.create({
      titulo: 'Curso A',
      data_inicio: '2026-05-20',
      capacidade: 8
    });

    await dataSource.Matricula.bulkCreate([
      {
        estudante_id: estudantes[0].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[1].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[2].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[3].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[4].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[5].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[6].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[7].id,
        curso_id: curso.id,
        status: 'matriculado'
      }
    ]);

    const response = await request(app).get('/pessoas/matriculas/lotadas');

    expect(response.status).toBe(STATUS.OK);
    expect(response.body).toEqual([{ curso_id: curso.id, count: 8 }]);
  });

  test('Não deve contabilizar matrículas canceladas', async () => {
    const curso = await dataSource.Curso.create({
      titulo: 'Curso A',
      data_inicio: '2026-05-20',
      capacidade: 8
    });

    await dataSource.Matricula.bulkCreate([
      {
        estudante_id: estudantes[0].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[1].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[2].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[3].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[4].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[5].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[6].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[7].id,
        curso_id: curso.id,
        status: 'cancelado'
      }
    ]);

    const response = await request(app).get('/pessoas/matriculas/lotadas');

    expect(response.status).toBe(STATUS.OK);
    expect(response.body).toEqual([]);
  });
});

describe('POST /Validação de capacidade - Testes de integração', () => {
  test('Deve permitir matrícula em curso com vagas disponíveis', async () => {
    const curso = await dataSource.Curso.create({
      titulo: 'Curso A',
      data_inicio: '2026-05-20',
      capacidade: 8
    });

    const response = await request(app)
      .post(`/pessoas/${estudantes[0].id}/matriculas`)
      .send({
        estudante_id: estudantes[0].id,
        curso_id: curso.id,
        status: 'matriculado'
      });

    expect(response.status).toBe(STATUS.CREATED);

    const totalMatriculas = await dataSource.Matricula.count({
      where: {
        curso_id: curso.id,
        status: 'matriculado'
      }
    });

    expect(totalMatriculas).toBe(1);
  });

  test('Não deve permitir matrícula em curso lotado', async () => {
    const curso = await dataSource.Curso.create({
      titulo: 'Curso A',
      data_inicio: '2026-05-20',
      capacidade: 8
    });

    await dataSource.Matricula.bulkCreate([
      {
        estudante_id: estudantes[0].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[1].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[2].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[3].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[4].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[5].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[6].id,
        curso_id: curso.id,
        status: 'matriculado'
      },
      {
        estudante_id: estudantes[7].id,
        curso_id: curso.id,
        status: 'matriculado'
      }
    ]);

    const novoEstudante = await dataSource.Pessoa.create({
      nome: 'Carlos Mendes',
      email: 'carlos@teste.com',
      cpf: '12345678909',
      ativo: true,
      role: 'estudante'
    });

    const response = await request(app)
      .post(`/pessoas/${novoEstudante.id}/matriculas`)
      .send({
        estudante_id: novoEstudante.id,
        curso_id: curso.id,
        status: 'matriculado'
      });

    expect(response.status).toBe(STATUS.CONFLICT);

    const totalMatriculas = await dataSource.Matricula.count({
      where: {
        curso_id: curso.id,
        status: 'matriculado'
      }
    });

    expect(totalMatriculas).toBe(8);
  });
});
