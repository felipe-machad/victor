const repo = require('../repositories/registro_temporadas.repository');
const seriesRepo = require('../repositories/series.repository');

const STATUS_VALIDOS = ['A_VER', 'ASSISTINDO', 'CONCLUIDO'];

async function listar(req, res) {
  try {
    const registros = await repo.buscarPorUsuario(req.usuario.id);
    res.json(registros);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function buscar(req, res) {
  try {
    const registro = await repo.buscarPorId(req.params.id, req.usuario.id);
    if (!registro) return res.status(404).json({ erro: 'Registro não encontrado' });
    res.json(registro);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function criar(req, res) {
  const { serie_id, numero_temporada, status } = req.body;

  if (!serie_id) return res.status(400).json({ erro: 'Série é obrigatória' });
  if (!numero_temporada || numero_temporada < 1) {
    return res.status(400).json({ erro: 'Número da temporada deve ser no mínimo 1' });
  }
  if (!status) return res.status(400).json({ erro: 'Status é obrigatório' });
  if (!STATUS_VALIDOS.includes(status)) {
    return res.status(400).json({ erro: `Status inválido. Use: ${STATUS_VALIDOS.join(', ')}` });
  }

  try {
    const serie = await seriesRepo.buscarPorId(serie_id);
    if (!serie) return res.status(404).json({ erro: 'Série não encontrada' });

    // RN3: número da temporada não pode ultrapassar o total de temporadas da série
    if (numero_temporada > serie.NUMERO_TEMPORADAS) {
      return res.status(400).json({
        erro: `A série possui apenas ${serie.NUMERO_TEMPORADAS} temporada(s). Temporada ${numero_temporada} não existe.`
      });
    }

    const id = await repo.criar(req.usuario.id, serie_id, numero_temporada, status);
    res.status(201).json({ id, usuario_id: req.usuario.id, serie_id, numero_temporada, status });
  } catch (err) {
    if (err.errorNum === 1) {
      return res.status(400).json({ erro: 'Você já possui um registro para esta temporada desta série' });
    }
    res.status(500).json({ erro: err.message });
  }
}

async function atualizar(req, res) {
  const { status } = req.body;

  if (!status) return res.status(400).json({ erro: 'Status é obrigatório' });
  if (!STATUS_VALIDOS.includes(status)) {
    return res.status(400).json({ erro: `Status inválido. Use: ${STATUS_VALIDOS.join(', ')}` });
  }

  try {
    const linhas = await repo.atualizar(req.params.id, req.usuario.id, status);
    if (linhas === 0) return res.status(404).json({ erro: 'Registro não encontrado' });
    res.json({ id: Number(req.params.id), status });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function remover(req, res) {
  try {
    const linhas = await repo.remover(req.params.id, req.usuario.id);
    if (linhas === 0) return res.status(404).json({ erro: 'Registro não encontrado' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

module.exports = { listar, buscar, criar, atualizar, remover };
