const repo = require('../repositories/leituras.repository');
const livrosRepo = require('../repositories/livros.repository');

const STATUS_VALIDOS = ['A_LER', 'LENDO', 'CONCLUIDO'];

async function listar(req, res) {
  try {
    const leituras = await repo.buscarPorUsuario(req.usuario.id);
    res.json(leituras);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function buscar(req, res) {
  try {
    const leitura = await repo.buscarPorId(req.params.id, req.usuario.id);
    if (!leitura) return res.status(404).json({ erro: 'Leitura não encontrada' });
    res.json(leitura);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function criar(req, res) {
  const { livro_id, status } = req.body;

  if (!livro_id) return res.status(400).json({ erro: 'Livro é obrigatório' });
  if (!status) return res.status(400).json({ erro: 'Status é obrigatório' });
  if (!STATUS_VALIDOS.includes(status)) {
    return res.status(400).json({ erro: `Status inválido. Use: ${STATUS_VALIDOS.join(', ')}` });
  }

  try {
    const livro = await livrosRepo.buscarPorId(livro_id);
    if (!livro) return res.status(404).json({ erro: 'Livro não encontrado' });

    const id = await repo.criar(req.usuario.id, livro_id, status);
    res.status(201).json({ id, usuario_id: req.usuario.id, livro_id, status });
  } catch (err) {
    if (err.errorNum === 1) {
      return res.status(400).json({ erro: 'Você já possui um registro de leitura para este livro' });
    }
    res.status(500).json({ erro: err.message });
  }
}

async function atualizar(req, res) {
  const { status, nota } = req.body;

  if (!status) return res.status(400).json({ erro: 'Status é obrigatório' });
  if (!STATUS_VALIDOS.includes(status)) {
    return res.status(400).json({ erro: `Status inválido. Use: ${STATUS_VALIDOS.join(', ')}` });
  }

  // RN1: nota somente entre 1 e 5
  if (nota !== undefined && nota !== null) {
    if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
      return res.status(400).json({ erro: 'Nota deve ser um número inteiro entre 1 e 5' });
    }
  }

  try {
    const linhas = await repo.atualizar(req.params.id, req.usuario.id, status, nota);
    if (linhas === 0) return res.status(404).json({ erro: 'Leitura não encontrada' });
    res.json({ id: Number(req.params.id), status, nota: nota || null });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function remover(req, res) {
  try {
    const linhas = await repo.remover(req.params.id, req.usuario.id);
    if (linhas === 0) return res.status(404).json({ erro: 'Leitura não encontrada' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

module.exports = { listar, buscar, criar, atualizar, remover };
