const { Router } = require('express');
const router = Router();

router.use('/auth', require('./auth.routes'));
router.use('/autores', require('./autores.routes'));
router.use('/livros', require('./livros.routes'));
router.use('/generos', require('./generos.routes'));
router.use('/filmes', require('./filmes.routes'));
router.use('/streamings', require('./streamings.routes'));
router.use('/series', require('./series.routes'));
router.use('/leituras', require('./leituras.routes'));
router.use('/avaliacoes-filmes', require('./avaliacoes_filmes.routes'));
router.use('/registro-temporadas', require('./registro_temporadas.routes'));

module.exports = router;
