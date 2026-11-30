'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkUpdate(
      'cursos',

      {
        capacidade: 10,
        updatedAt: new Date()
      },
      { id: 8 },
      {}
    );
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('cursos', null, {});
  }
};
