function validaEmail (email){

  if(typeof email !== 'string') return false

  const regeX = /^[a-zA-Z0-9_+-]+(?:\.[a-zA-Z0-9_+-]+)*@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/
  return regeX.test(email)
}

module.exports = validaEmail