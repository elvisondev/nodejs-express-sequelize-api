'use strict';

const {Op} = require('sequelize');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
      'roles',
      [
        {
          nome: 'docente',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          nome: 'estudante',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ],
      {}
    );
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('roles', {
      nome: {
        [Op.in]: ['docente', 'estudante']
      }
    });
  }
};
