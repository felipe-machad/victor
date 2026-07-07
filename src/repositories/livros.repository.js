const oracledb = require('oracledb');
const { getConnection } = require('../config/database');

async function buscarTodos() {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `SELECT l.id, l.titulo, l.autor_id, a.nome AS autor_nome,
              l.ano_publicacao, l.genero, l.numero_paginas
       FROM livros l
       JOIN autores a ON l.autor_id = a.id
       ORDER BY l.titulo`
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
      `SELECT l.id, l.titulo, l.autor_id, a.nome AS autor_nome,
              l.ano_publicacao, l.genero, l.numero_paginas
       FROM livros l
       JOIN autores a ON l.autor_id = a.id
       WHERE l.id = :id`,
      [id]
    );
    return result.rows[0] || null;
  } finally {
    await conn.close();
  }
}

async function criar(titulo, autor_id, ano_publicacao, genero, numero_paginas) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `INSERT INTO livros (titulo, autor_id, ano_publicacao, genero, numero_paginas)
       VALUES (:titulo, :autor_id, :ano_publicacao, :genero, :numero_paginas)
       RETURNING id INTO :newId`,
      {
        titulo,
        autor_id,
        ano_publicacao: ano_publicacao || null,
        genero: genero || null,
        numero_paginas: numero_paginas || null,
        newId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      },
      { autoCommit: true }
    );
    return result.outBinds.newId[0];
  } finally {
    await conn.close();
  }
}

async function atualizar(id, titulo, autor_id, ano_publicacao, genero, numero_paginas) {
  const conn = await getConnection();
  try {
    const result = await conn.execute(
      `UPDATE livros
       SET titulo = :titulo, autor_id = :autor_id, ano_publicacao = :ano_publicacao,
           genero = :genero, numero_paginas = :numero_paginas
       WHERE id = :id`,
      {
        titulo,
        autor_id,
        ano_publicacao: ano_publicacao || null,
        genero: genero || null,
        numero_paginas: numero_paginas || null,
        id
      },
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
      'DELETE FROM livros WHERE id = :id',
      [id],
      { autoCommit: true }
    );
    return result.rowsAffected;
  } finally {
    await conn.close();
  }
}

module.exports = { buscarTodos, buscarPorId, criar, atualizar, remover };
