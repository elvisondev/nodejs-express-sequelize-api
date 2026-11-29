'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up (queryInterface, Sequelize) {
     await queryInterface.sequelize.query(` UPDATE pessoas
      SET role_id = (
      SELECT id FROM roles
      WHERE roles.nome = pessoas.role
    )`);

  },

  // eslint-disable-next-line no-unused-vars
  async down (queryInterface, Sequelize) {

  await queryInterface.sequelize.query(`UPDATE pessoas SET role_id = NULL` );

  }
};
