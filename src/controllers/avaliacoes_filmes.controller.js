const repo = require('../repositories/avaliacoes_filmes.repository');
const filmesRepo = require('../repositories/filmes.repository');

const STATUS_VALIDOS = ['A_VER', 'CONCLUIDO'];

async function listar(req, res) {
  try {
    const avaliacoes = await repo.buscarPorUsuario(req.usuario.id);
    res.json(avaliacoes);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function buscar(req, res) {
  try {
    const avaliacao = await repo.buscarPorId(req.params.id, req.usuario.id);
    if (!avaliacao) return res.status(404).json({ erro: 'Avaliação não encontrada' });
    res.json(avaliacao);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function criar(req, res) {
  const { filme_id, status, nota } = req.body;

  if (!filme_id) return res.status(400).json({ erro: 'Filme é obrigatório' });
  if (!status) return res.status(400).json({ erro: 'Status é obrigatório' });
  if (!STATUS_VALIDOS.includes(status)) {
    return res.status(400).json({ erro: `Status inválido. Use: ${STATUS_VALIDOS.join(', ')}` });
  }

  // RN2: nota somente entre 1 e 5
  if (nota !== undefined && nota !== null) {
    if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
      return res.status(400).json({ erro: 'Nota deve ser um número inteiro entre 1 e 5' });
    }
  }

  try {
    const filme = await filmesRepo.buscarPorId(filme_id);
    if (!filme) return res.status(404).json({ erro: 'Filme não encontrado' });

    const id = await repo.criar(req.usuario.id, filme_id, status, nota);
    res.status(201).json({ id, usuario_id: req.usuario.id, filme_id, status, nota: nota || null });
  } catch (err) {
    // RN2: UK_USUARIO_FILME garante única avaliação por filme por usuário
    if (err.errorNum === 1) {
      return res.status(400).json({ erro: 'Você já possui uma avaliação para este filme' });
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

  // RN2: nota somente entre 1 e 5
  if (nota !== undefined && nota !== null) {
    if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
      return res.status(400).json({ erro: 'Nota deve ser um número inteiro entre 1 e 5' });
    }
  }

  try {
    const linhas = await repo.atualizar(req.params.id, req.usuario.id, status, nota);
    if (linhas === 0) return res.status(404).json({ erro: 'Avaliação não encontrada' });
    res.json({ id: Number(req.params.id), status, nota: nota || null });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function remover(req, res) {
  try {
    const linhas = await repo.remover(req.params.id, req.usuario.id);
    if (linhas === 0) return res.status(404).json({ erro: 'Avaliação não encontrada' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

module.exports = { listar, buscar, criar, atualizar, remover };
