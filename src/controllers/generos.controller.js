const repo = require('../repositories/generos.repository');

async function listar(req, res) {
  try {
    const generos = await repo.buscarTodos();
    res.json(generos);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function buscar(req, res) {
  try {
    const genero = await repo.buscarPorId(req.params.id);
    if (!genero) return res.status(404).json({ erro: 'Gênero não encontrado' });
    res.json(genero);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function criar(req, res) {
  const { nome } = req.body;
  if (!nome) return res.status(400).json({ erro: 'Nome é obrigatório' });

  try {
    const id = await repo.criar(nome);
    res.status(201).json({ id, nome });
  } catch (err) {
    if (err.errorNum === 1) {
      return res.status(400).json({ erro: 'Já existe um gênero com esse nome' });
    }
    res.status(500).json({ erro: err.message });
  }
}

async function atualizar(req, res) {
  const { nome } = req.body;
  if (!nome) return res.status(400).json({ erro: 'Nome é obrigatório' });

  try {
    const linhas = await repo.atualizar(req.params.id, nome);
    if (linhas === 0) return res.status(404).json({ erro: 'Gênero não encontrado' });
    res.json({ id: Number(req.params.id), nome });
  } catch (err) {
    if (err.errorNum === 1) {
      return res.status(400).json({ erro: 'Já existe um gênero com esse nome' });
    }
    res.status(500).json({ erro: err.message });
  }
}

async function remover(req, res) {
  try {
    const linhas = await repo.remover(req.params.id);
    if (linhas === 0) return res.status(404).json({ erro: 'Gênero não encontrado' });
    res.status(204).send();
  } catch (err) {
    if (err.errorNum === 2292) {
      return res.status(400).json({ erro: 'Gênero possui filmes cadastrados e não pode ser excluído' });
    }
    res.status(500).json({ erro: err.message });
  }
}

module.exports = { listar, buscar, criar, atualizar, remover };
