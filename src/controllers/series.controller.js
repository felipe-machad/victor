const repo = require('../repositories/series.repository');
const streamingsRepo = require('../repositories/streamings.repository');

async function listar(req, res) {
  try {
    const series = await repo.buscarTodos();
    res.json(series);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function buscar(req, res) {
  try {
    const serie = await repo.buscarPorId(req.params.id);
    if (!serie) return res.status(404).json({ erro: 'Série não encontrada' });
    res.json(serie);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function criar(req, res) {
  const { titulo, streaming_id, numero_temporadas, genero, sinopse } = req.body;

  if (!titulo) return res.status(400).json({ erro: 'Título é obrigatório' });
  if (!streaming_id) return res.status(400).json({ erro: 'Streaming é obrigatório' });
  if (!numero_temporadas || numero_temporadas < 1) {
    return res.status(400).json({ erro: 'Número de temporadas deve ser no mínimo 1' });
  }

  try {
    const streaming = await streamingsRepo.buscarPorId(streaming_id);
    if (!streaming) return res.status(404).json({ erro: 'Streaming não encontrado' });

    const id = await repo.criar(titulo, streaming_id, numero_temporadas, genero, sinopse);
    res.status(201).json({ id, titulo, streaming_id, numero_temporadas, genero, sinopse });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function atualizar(req, res) {
  const { titulo, streaming_id, numero_temporadas, genero, sinopse } = req.body;

  if (!titulo) return res.status(400).json({ erro: 'Título é obrigatório' });
  if (!streaming_id) return res.status(400).json({ erro: 'Streaming é obrigatório' });
  if (!numero_temporadas || numero_temporadas < 1) {
    return res.status(400).json({ erro: 'Número de temporadas deve ser no mínimo 1' });
  }

  try {
    const streaming = await streamingsRepo.buscarPorId(streaming_id);
    if (!streaming) return res.status(404).json({ erro: 'Streaming não encontrado' });

    const linhas = await repo.atualizar(req.params.id, titulo, streaming_id, numero_temporadas, genero, sinopse);
    if (linhas === 0) return res.status(404).json({ erro: 'Série não encontrada' });
    res.json({ id: Number(req.params.id), titulo, streaming_id, numero_temporadas, genero, sinopse });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function remover(req, res) {
  try {
    const linhas = await repo.remover(req.params.id);
    if (linhas === 0) return res.status(404).json({ erro: 'Série não encontrada' });
    res.status(204).send();
  } catch (err) {
    if (err.errorNum === 2292) {
      return res.status(400).json({ erro: 'Série possui registros de temporada e não pode ser excluída' });
    }
    res.status(500).json({ erro: err.message });
  }
}

module.exports = { listar, buscar, criar, atualizar, remover };
