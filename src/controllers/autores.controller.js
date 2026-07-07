const repo = require('../repositories/autores.repository');

async function listar(req, res) {
  try {
    const autores = await repo.buscarTodos();
    res.json(autores);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function buscar(req, res) {
  try {
    const autor = await repo.buscarPorId(req.params.id);
    if (!autor) return res.status(404).json({ erro: 'Autor não encontrado' });
    res.json(autor);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function criar(req, res) {
  const { nome, nacionalidade } = req.body;
  if (!nome) return res.status(400).json({ erro: 'Nome é obrigatório' });

  try {
    const id = await repo.criar(nome, nacionalidade);
    res.status(201).json({ id, nome, nacionalidade: nacionalidade || null });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function atualizar(req, res) {
  const { nome, nacionalidade } = req.body;
  if (!nome) return res.status(400).json({ erro: 'Nome é obrigatório' });

  try {
    const linhas = await repo.atualizar(req.params.id, nome, nacionalidade);
    if (linhas === 0) return res.status(404).json({ erro: 'Autor não encontrado' });
    res.json({ id: Number(req.params.id), nome, nacionalidade: nacionalidade || null });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function remover(req, res) {
  try {
    const linhas = await repo.remover(req.params.id);
    if (linhas === 0) return res.status(404).json({ erro: 'Autor não encontrado' });
    res.status(204).send();
  } catch (err) {
    if (err.errorNum === 2292) {
      return res.status(400).json({ erro: 'Autor possui livros cadastrados e não pode ser excluído' });
    }
    res.status(500).json({ erro: err.message });
  }
}

module.exports = { listar, buscar, criar, atualizar, remover };
