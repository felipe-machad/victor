const oracledb = require('oracledb');
const { getConnection } = require('../config/database');

async function buscarTodos() {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      'SELECT id, nome, nacionalidade FROM autores ORDER BY nome'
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
      'SELECT id, nome, nacionalidade FROM autores WHERE id = :id',
      [id]
    );
    return result.rows[0] || null;
  } finally {
    await conn.close();
  }
}

async function criar(nome, nacionalidade) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `INSERT INTO autores (nome, nacionalidade)
       VALUES (:nome, :nacionalidade)
       RETURNING id INTO :newId`,
      {
        nome,
        nacionalidade: nacionalidade || null,
        newId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      },
      { autoCommit: true }
    );
    return result.outBinds.newId[0];
  } finally {
    await conn.close();
  }
}

async function atualizar(id, nome, nacionalidade) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      'UPDATE autores SET nome = :nome, nacionalidade = :nacionalidade WHERE id = :id',
      { nome, nacionalidade: nacionalidade || null, id },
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
      'DELETE FROM autores WHERE id = :id',
      [id],
      { autoCommit: true }
    );
    return result.rowsAffected;
  } finally {
    await conn.close();
  }
}

module.exports = { buscarTodos, buscarPorId, criar, atualizar, remover };
