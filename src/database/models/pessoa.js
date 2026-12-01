'use strict';
const validaCPF = require('../../utils/helpperCpf.js');
const validaEmail =require('../../utils/validaEmail.js')
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Pessoa extends Model {
    static associate(models) {
      // define association here
      // * O FK ou chave estrangeira foreignKey sendo relacionada no banco de ponta a ponta
      Pessoa.hasMany(models.Curso, {
        foreignKey: 'docente_id'
      });
      Pessoa.hasMany(models.Matricula, {
        foreignKey: 'estudante_id',
        scope: { status: 'matriculado' },
        as: 'aulasMatriculadas'
      });
      Pessoa.hasMany(models.Matricula, {
        foreignKey: 'estudante_id',
        as: 'todasMatriculas'
      });

      Pessoa.belongsTo(models.Role, {
        foreignKey: 'role_id'
      });
    }
  }
  Pessoa.init(
    {
      nome: {
        type: DataTypes.STRING,
        validate: {
          len: {
            args: [3, 150],
            msg: 'O campo nome deve ter no minímo 3 caracteres'
          }
        }
      },
      email: {
        type: DataTypes.STRING,
        validate: {
          emailValido: (email) => {
            if(!validaEmail(email)) throw new Error('Formato do e-mail inválido')
          }
        }
      },
      cpf: {
        type: DataTypes.STRING,
        validate: {
          cpfValido: cpf => {
            if (!validaCPF(cpf)) throw new Error('Número de CPF inválido');
          }
        }
      },
      ativo: DataTypes.BOOLEAN,
      role: DataTypes.STRING,
      role_id: {
        type:DataTypes.INTEGER,
        allowNull: true
      }
    },
    {
      sequelize,
      modelName: 'Pessoa',
      tableName: 'pessoas',
      // * Metodo do sequlize onde eu uso o case de SoftDelet
      paranoid: true,
      // * Metodo onde eu retorno na minha consulta apenas ususarios ativos/escopo padrão
      defaultScope: {
        where: {
          ativo: true
        }
      },
      // * Add o scopes para buscarmos todos os registros
      scopes: {
        registros: {
          where: {}
        },
        byRole(role_id) {
          return {
            where: {
              role_id: role_id
            }
          };
        }
      }
    }
  );
  return Pessoa;
};
