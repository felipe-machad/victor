const repo = require('../repositories/streamings.repository');

async function listar(req, res) {
  try {
    const streamings = await repo.buscarTodos();
    res.json(streamings);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function buscar(req, res) {
  try {
    const streaming = await repo.buscarPorId(req.params.id);
    if (!streaming) return res.status(404).json({ erro: 'Streaming não encontrado' });
    res.json(streaming);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function criar(req, res) {
  const { nome, descricao } = req.body;
  if (!nome) return res.status(400).json({ erro: 'Nome é obrigatório' });

  try {
    const id = await repo.criar(nome, descricao);
    res.status(201).json({ id, nome, descricao: descricao || null });
  } catch (err) {
    if (err.errorNum === 1) {
      return res.status(400).json({ erro: 'Já existe um streaming com esse nome' });
    }
    res.status(500).json({ erro: err.message });
  }
}

async function atualizar(req, res) {
  const { nome, descricao } = req.body;
  if (!nome) return res.status(400).json({ erro: 'Nome é obrigatório' });

  try {
    const linhas = await repo.atualizar(req.params.id, nome, descricao);
    if (linhas === 0) return res.status(404).json({ erro: 'Streaming não encontrado' });
    res.json({ id: Number(req.params.id), nome, descricao: descricao || null });
  } catch (err) {
    if (err.errorNum === 1) {
      return res.status(400).json({ erro: 'Já existe um streaming com esse nome' });
    }
    res.status(500).json({ erro: err.message });
  }
}

async function remover(req, res) {
  try {
    const linhas = await repo.remover(req.params.id);
    if (linhas === 0) return res.status(404).json({ erro: 'Streaming não encontrado' });
    res.status(204).send();
  } catch (err) {
    if (err.errorNum === 2292) {
      return res.status(400).json({ erro: 'Streaming possui séries cadastradas e não pode ser excluído' });
    }
    res.status(500).json({ erro: err.message });
  }
}

module.exports = { listar, buscar, criar, atualizar, remover };
