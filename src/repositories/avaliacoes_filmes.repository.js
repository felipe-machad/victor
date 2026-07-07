const oracledb = require('oracledb');
const { getConnection } = require('../config/database');

async function buscarPorUsuario(usuario_id) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `SELECT af.id, af.usuario_id, af.filme_id, f.titulo AS filme_titulo,
              af.status, af.nota
       FROM avaliacoes_filmes af
       JOIN filmes f ON af.filme_id = f.id
       WHERE af.usuario_id = :usuario_id
       ORDER BY f.titulo`,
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
      `SELECT af.id, af.usuario_id, af.filme_id, f.titulo AS filme_titulo,
              af.status, af.nota
       FROM avaliacoes_filmes af
       JOIN filmes f ON af.filme_id = f.id
       WHERE af.id = :id AND af.usuario_id = :usuario_id`,
      [id, usuario_id]
    );
    return result.rows[0] || null;
  } finally {
    await conn.close();
  }
}

async function criar(usuario_id, filme_id, status, nota) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `INSERT INTO avaliacoes_filmes (usuario_id, filme_id, status, nota)
       VALUES (:usuario_id, :filme_id, :status, :nota)
       RETURNING id INTO :newId`,
      {
        usuario_id,
        filme_id,
        status,
        nota: nota || null,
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
      `UPDATE avaliacoes_filmes SET status = :status, nota = :nota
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
      'DELETE FROM avaliacoes_filmes WHERE id = :id AND usuario_id = :usuario_id',
      [id, usuario_id],
      { autoCommit: true }
    );
    return result.rowsAffected;
  } finally {
    await conn.close();
  }
}

module.exports = { buscarPorUsuario, buscarPorId, criar, atualizar, remover };
