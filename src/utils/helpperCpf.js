function validaCPF(cpf) {
  if (typeof cpf !== 'string' || cpf.length !== 11 || !/^[0-9]+$/.test(cpf)) return false;
  return true;
}

module.exports = validaCPF;