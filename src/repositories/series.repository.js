const oracledb = require('oracledb');
const { getConnection } = require('../config/database');

async function buscarTodos() {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `SELECT s.id, s.titulo, s.streaming_id, st.nome AS streaming_nome,
              s.numero_temporadas, s.genero, s.sinopse
       FROM series s
       JOIN streamings st ON s.streaming_id = st.id
       ORDER BY s.titulo`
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
      `SELECT s.id, s.titulo, s.streaming_id, st.nome AS streaming_nome,
              s.numero_temporadas, s.genero, s.sinopse
       FROM series s
       JOIN streamings st ON s.streaming_id = st.id
       WHERE s.id = :id`,
      [id]
    );
    return result.rows[0] || null;
  } finally {
    await conn.close();
  }
}

async function criar(titulo, streaming_id, numero_temporadas, genero, sinopse) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `INSERT INTO series (titulo, streaming_id, numero_temporadas, genero, sinopse)
       VALUES (:titulo, :streaming_id, :numero_temporadas, :genero, :sinopse)
       RETURNING id INTO :newId`,
      {
        titulo,
        streaming_id,
        numero_temporadas,
        genero: genero || null,
        sinopse: sinopse || null,
        newId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      },
      { autoCommit: true }
    );
    return result.outBinds.newId[0];
  } finally {
    await conn.close();
  }
}

async function atualizar(id, titulo, streaming_id, numero_temporadas, genero, sinopse) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `UPDATE series
       SET titulo = :titulo, streaming_id = :streaming_id,
           numero_temporadas = :numero_temporadas, genero = :genero, sinopse = :sinopse
       WHERE id = :id`,
      { titulo, streaming_id, numero_temporadas, genero: genero || null, sinopse: sinopse || null, id },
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
      'DELETE FROM series WHERE id = :id',
      [id],
      { autoCommit: true }
    );
    return result.rowsAffected;
  } finally {
    await conn.close();
  }
}

module.exports = { buscarTodos, buscarPorId, criar, atualizar, remover };
