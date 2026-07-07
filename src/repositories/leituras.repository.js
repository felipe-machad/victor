const oracledb = require('oracledb');
const { getConnection } = require('../config/database');

async function buscarPorUsuario(usuario_id) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `SELECT lt.id, lt.usuario_id, lt.livro_id, l.titulo AS livro_titulo,
              lt.status, lt.nota
       FROM leituras lt
       JOIN livros l ON lt.livro_id = l.id
       WHERE lt.usuario_id = :usuario_id
       ORDER BY l.titulo`,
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
      `SELECT lt.id, lt.usuario_id, lt.livro_id, l.titulo AS livro_titulo,
              lt.status, lt.nota
       FROM leituras lt
       JOIN livros l ON lt.livro_id = l.id
       WHERE lt.id = :id AND lt.usuario_id = :usuario_id`,
      [id, usuario_id]
    );
    return result.rows[0] || null;
  } finally {
    await conn.close();
  }
}

async function criar(usuario_id, livro_id, status) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `INSERT INTO leituras (usuario_id, livro_id, status)
       VALUES (:usuario_id, :livro_id, :status)
       RETURNING id INTO :newId`,
      {
        usuario_id,
        livro_id,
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

async function atualizar(id, usuario_id, status, nota) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `UPDATE leituras SET status = :status, nota = :nota
       WHERE id = :id AND usuario_id = :usuario_id`,
      { status, nota: nota || null, id, usuario_id },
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
      'DELETE FROM leituras WHERE id = :id AND usuario_id = :usuario_id',
      [id, usuario_id],
      { autoCommit: true }
    );
    return result.rowsAffected;
  } finally {
    await conn.close();
  }
}

module.exports = { buscarPorUsuario, buscarPorId, criar, atualizar, remover };
