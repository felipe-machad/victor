const oracledb = require('oracledb');
const { getConnection } = require('../config/database');

async function buscarTodos() {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `SELECT f.id, f.titulo, f.genero_id, g.nome AS genero_nome, f.sinopse, f.elenco
       FROM filmes f
       JOIN generos g ON f.genero_id = g.id
       ORDER BY f.titulo`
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
      `SELECT f.id, f.titulo, f.genero_id, g.nome AS genero_nome, f.sinopse, f.elenco
       FROM filmes f
       JOIN generos g ON f.genero_id = g.id
       WHERE f.id = :id`,
      [id]
    );
    return result.rows[0] || null;
  } finally {
    await conn.close();
  }
}

async function criar(titulo, genero_id, sinopse, elenco) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `INSERT INTO filmes (titulo, genero_id, sinopse, elenco)
       VALUES (:titulo, :genero_id, :sinopse, :elenco)
       RETURNING id INTO :newId`,
      {
        titulo,
        genero_id,
        sinopse: sinopse || null,
        elenco: elenco || null,
        newId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      },
      { autoCommit: true }
    );
    return result.outBinds.newId[0];
  } finally {
    await conn.close();
  }
}

async function atualizar(id, titulo, genero_id, sinopse, elenco) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `UPDATE filmes
       SET titulo = :titulo, genero_id = :genero_id, sinopse = :sinopse, elenco = :elenco
       WHERE id = :id`,
      { titulo, genero_id, sinopse: sinopse || null, elenco: elenco || null, id },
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
      'DELETE FROM filmes WHERE id = :id',
      [id],
      { autoCommit: true }
    );
    return result.rowsAffected;
  } finally {
    await conn.close();
  }
}

module.exports = { buscarTodos, buscarPorId, criar, atualizar, remover };
