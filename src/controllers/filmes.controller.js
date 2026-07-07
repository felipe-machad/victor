const repo = require('../repositories/filmes.repository');
const generosRepo = require('../repositories/generos.repository');

async function listar(req, res) {
  try {
    const filmes = await repo.buscarTodos();
    res.json(filmes);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function buscar(req, res) {
  try {
    const filme = await repo.buscarPorId(req.params.id);
    if (!filme) return res.status(404).json({ erro: 'Filme não encontrado' });
    res.json(filme);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function criar(req, res) {
  const { titulo, genero_id, sinopse, elenco } = req.body;

  if (!titulo) return res.status(400).json({ erro: 'Título é obrigatório' });
  if (!genero_id) return res.status(400).json({ erro: 'Gênero é obrigatório' });

  try {
    const genero = await generosRepo.buscarPorId(genero_id);
    if (!genero) return res.status(404).json({ erro: 'Gênero não encontrado' });

    const id = await repo.criar(titulo, genero_id, sinopse, elenco);
    res.status(201).json({ id, titulo, genero_id, sinopse, elenco });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function atualizar(req, res) {
  const { titulo, genero_id, sinopse, elenco } = req.body;

  if (!titulo) return res.status(400).json({ erro: 'Título é obrigatório' });
  if (!genero_id) return res.status(400).json({ erro: 'Gênero é obrigatório' });

  try {
    const genero = await generosRepo.buscarPorId(genero_id);
    if (!genero) return res.status(404).json({ erro: 'Gênero não encontrado' });

    const linhas = await repo.atualizar(req.params.id, titulo, genero_id, sinopse, elenco);
    if (linhas === 0) return res.status(404).json({ erro: 'Filme não encontrado' });
    res.json({ id: Number(req.params.id), titulo, genero_id, sinopse, elenco });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function remover(req, res) {
  try {
    const linhas = await repo.remover(req.params.id);
    if (linhas === 0) return res.status(404).json({ erro: 'Filme não encontrado' });
    res.status(204).send();
  } catch (err) {
    if (err.errorNum === 2292) {
      return res.status(400).json({ erro: 'Filme possui avaliações cadastradas e não pode ser excluído' });
    }
    res.status(500).json({ erro: err.message });
  }
}

module.exports = { listar, buscar, criar, atualizar, remover };
