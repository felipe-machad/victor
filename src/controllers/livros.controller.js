const repo = require('../repositories/livros.repository');
const autoresRepo = require('../repositories/autores.repository');

async function listar(req, res) {
  try {
    const livros = await repo.buscarTodos();
    res.json(livros);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function buscar(req, res) {
  try {
    const livro = await repo.buscarPorId(req.params.id);
    if (!livro) return res.status(404).json({ erro: 'Livro não encontrado' });
    res.json(livro);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function criar(req, res) {
  const { titulo, autor_id, ano_publicacao, genero, numero_paginas } = req.body;

  if (!titulo) return res.status(400).json({ erro: 'Título é obrigatório' });
  if (!autor_id) return res.status(400).json({ erro: 'Autor é obrigatório' });

  try {
    const autor = await autoresRepo.buscarPorId(autor_id);
    if (!autor) return res.status(404).json({ erro: 'Autor não encontrado' });

    const id = await repo.criar(titulo, autor_id, ano_publicacao, genero, numero_paginas);
    res.status(201).json({ id, titulo, autor_id, ano_publicacao, genero, numero_paginas });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function atualizar(req, res) {
  const { titulo, autor_id, ano_publicacao, genero, numero_paginas } = req.body;

  if (!titulo) return res.status(400).json({ erro: 'Título é obrigatório' });
  if (!autor_id) return res.status(400).json({ erro: 'Autor é obrigatório' });

  try {
    const autor = await autoresRepo.buscarPorId(autor_id);
    if (!autor) return res.status(404).json({ erro: 'Autor não encontrado' });

    const linhas = await repo.atualizar(req.params.id, titulo, autor_id, ano_publicacao, genero, numero_paginas);
    if (linhas === 0) return res.status(404).json({ erro: 'Livro não encontrado' });
    res.json({ id: Number(req.params.id), titulo, autor_id, ano_publicacao, genero, numero_paginas });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function remover(req, res) {
  try {
    const linhas = await repo.remover(req.params.id);
    if (linhas === 0) return res.status(404).json({ erro: 'Livro não encontrado' });
    res.status(204).send();
  } catch (err) {
    if (err.errorNum === 2292) {
      return res.status(400).json({ erro: 'Livro possui leituras cadastradas e não pode ser excluído' });
    }
    res.status(500).json({ erro: err.message });
  }
}

module.exports = { listar, buscar, criar, atualizar, remover };
