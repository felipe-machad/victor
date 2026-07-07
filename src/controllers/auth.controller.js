const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const repo = require('../repositories/usuarios.repository');

async function registrar(req, res) {
  const { nome_completo, email, senha } = req.body;

  if (!nome_completo) return res.status(400).json({ erro: 'Nome completo é obrigatório' });
  if (!email) return res.status(400).json({ erro: 'E-mail é obrigatório' });
  if (!senha) return res.status(400).json({ erro: 'Senha é obrigatória' });

  try {
    const usuarioExistente = await repo.buscarPorEmail(email);
    if (usuarioExistente) {
      return res.status(400).json({ erro: 'E-mail já cadastrado' });
    }

    const senha_hash = await bcrypt.hash(senha, 10);
    const id = await repo.criar(nome_completo, email, senha_hash);

    res.status(201).json({ id, nome_completo, email });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function login(req, res) {
  const { email, senha } = req.body;

  if (!email) return res.status(400).json({ erro: 'E-mail é obrigatório' });
  if (!senha) return res.status(400).json({ erro: 'Senha é obrigatória' });

  try {
    const usuario = await repo.buscarPorEmail(email);
    if (!usuario) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos' });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.SENHA_HASH);
    if (!senhaValida) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos' });
    }

    const token = jwt.sign(
      { id: usuario.ID, email: usuario.EMAIL },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    res.json({ token, usuario: { id: usuario.ID, nome_completo: usuario.NOME_COMPLETO, email: usuario.EMAIL } });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

module.exports = { registrar, login };
