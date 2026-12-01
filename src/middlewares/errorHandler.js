const { UniqueConstraintError, ValidationError } = require('sequelize');
const ErrorBase = require('../error/ErrorBase.js');
const ErrorBadRequest = require('../error/BadRequest.js');
const ErrorConflict = require('../error/Conflict.js');

// eslint-disable-next-line no-unused-vars
function ErrorHandler(error, req, res, next) {
  if (error instanceof ErrorBase) {
    error.sendResponse(res);
  } else if (error instanceof UniqueConstraintError) {
    const field = error.errors?.[0]?.path;

    return new ErrorConflict(
      field
        ? `O valor informado para o campo '${field}' já está cadastrado.`
        : 'O valor informado já está cadastrado.'
    ).sendResponse(res);
  } else if (error instanceof ValidationError) {
    return new ErrorBadRequest(
      'Os dados informados são inválidos. Verifique os campos e tente novamente.'
    ).sendResponse(res);
  } else {
    console.error(error);
    return new ErrorBase().sendResponse(res);
  }
}

module.exports = ErrorHandler;
