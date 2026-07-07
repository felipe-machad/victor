const oracledb = require('oracledb');
const { getConnection } = require('../config/database');

async function buscarTodos() {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      'SELECT id, nome, descricao FROM streamings ORDER BY nome'
    );
    return result.rows;
  } finally {
    await conn.close();
  }
}

async function buscarPorId(id) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      'SELECT id, nome, descricao FROM streamings WHERE id = :id',
      [id]
    );
    return result.rows[0] || null;
  } finally {
    await conn.close();
  }
}

async function criar(nome, descricao) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `INSERT INTO streamings (nome, descricao) VALUES (:nome, :descricao) RETURNING id INTO :newId`,
      {
        nome,
        descricao: descricao || null,
        newId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      },
      { autoCommit: true }
    );
    return result.outBinds.newId[0];
  } finally {
    await conn.close();
  }
}

async function atualizar(id, nome, descricao) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      'UPDATE streamings SET nome = :nome, descricao = :descricao WHERE id = :id',
      { nome, descricao: descricao || null, id },
      { autoCommit: true }
    );
    return result.rowsAffected;
  } finally {
    await conn.close();
  }
}

async function remover(id) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      'DELETE FROM streamings WHERE id = :id',
      [id],
      { autoCommit: true }
    );
    return result.rowsAffected;
  } finally {
    await conn.close();
  }
}

module.exports = { buscarTodos, buscarPorId, criar, atualizar, remover };
