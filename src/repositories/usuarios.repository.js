const oracledb = require('oracledb');
const { getConnection } = require('../config/database');

async function buscarPorEmail(email) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      'SELECT id, nome_completo, email, senha_hash FROM usuarios WHERE email = :email',
      [email]
    );
    return result.rows[0] || null;
  } finally {
    await conn.close();
  }
}

async function buscarPorId(id) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      'SELECT id, nome_completo, email, data_criacao FROM usuarios WHERE id = :id',
      [id]
    );
    return result.rows[0] || null;
  } finally {
    await conn.close();
  }
}

async function criar(nome_completo, email, senha_hash) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `INSERT INTO usuarios (nome_completo, email, senha_hash)
       VALUES (:nome_completo, :email, :senha_hash)
       RETURNING id INTO :newId`,
      {
        nome_completo,
        email,
        senha_hash,
        newId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      },
      { autoCommit: true }
    );
    return result.outBinds.newId[0];
  } finally {
    await conn.close();
  }
}

module.exports = { buscarPorEmail, buscarPorId, criar };
