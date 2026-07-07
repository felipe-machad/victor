const oracledb = require('oracledb');
const { getConnection } = require('../config/database');

async function buscarPorUsuario(usuario_id) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `SELECT rt.id, rt.usuario_id, rt.serie_id, s.titulo AS serie_titulo,
              s.numero_temporadas, rt.numero_temporada, rt.status
       FROM registro_temporadas rt
       JOIN series s ON rt.serie_id = s.id
       WHERE rt.usuario_id = :usuario_id
       ORDER BY s.titulo, rt.numero_temporada`,
      [usuario_id]
    );
    return result.rows;
  } finally {
    await conn.close();
  }
}

async function buscarPorId(id, usuario_id) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `SELECT rt.id, rt.usuario_id, rt.serie_id, s.titulo AS serie_titulo,
              s.numero_temporadas, rt.numero_temporada, rt.status
       FROM registro_temporadas rt
       JOIN series s ON rt.serie_id = s.id
       WHERE rt.id = :id AND rt.usuario_id = :usuario_id`,
      [id, usuario_id]
    );
    return result.rows[0] || null;
  } finally {
    await conn.close();
  }
}

async function criar(usuario_id, serie_id, numero_temporada, status) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `INSERT INTO registro_temporadas (usuario_id, serie_id, numero_temporada, status)
       VALUES (:usuario_id, :serie_id, :numero_temporada, :status)
       RETURNING id INTO :newId`,
      {
        usuario_id,
        serie_id,
        numero_temporada,
        status,
        newId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      },
      { autoCommit: true }
    );
    return result.outBinds.newId[0];
  } finally {
    await conn.close();
  }
}

async function atualizar(id, usuario_id, status) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `UPDATE registro_temporadas SET status = :status
       WHERE id = :id AND usuario_id = :usuario_id`,
      { status, id, usuario_id },
      { autoCommit: true }
    );
    return result.rowsAffected;
  } finally {
    await conn.close();
  }
}

async function remover(id, usuario_id) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      'DELETE FROM registro_temporadas WHERE id = :id AND usuario_id = :usuario_id',
      [id, usuario_id],
      { autoCommit: true }
    );
    return result.rowsAffected;
  } finally {
    await conn.close();
  }
}

module.exports = { buscarPorUsuario, buscarPorId, criar, atualizar, remover };
