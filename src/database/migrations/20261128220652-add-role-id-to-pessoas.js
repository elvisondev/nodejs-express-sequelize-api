'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('pessoas', 'role_id', {
      allowNull: true,
      type: Sequelize.INTEGER,
      references: { model: 'roles', key: 'id' }
    });
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('pessoas', 'role_id');
  }
};
