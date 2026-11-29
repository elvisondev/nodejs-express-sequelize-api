'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Role extends Model {
    static associate(models) {
      Role.hasMany(models.Pessoa, {
        foreignKey: 'role_id'
      });
    }
  }
  Role.init(
    {
      nome: {
        allowNull: false,
        unique:true,
        type: DataTypes.STRING,
        validate: {
          notEmpty: true
        }
      }
    },
    {
      sequelize,
      modelName: 'Role',
      tableName:'roles'
    }
  );
  return Role;
};
