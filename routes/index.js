const express = require('express');
const router = express.Router();

const tmdbRouter = require('./tmdb');
const weatherRouter = require('./weather');
const newsRouter = require('./news');

router.use('/tmdb', tmdbRouter);
router.use('/weather', weatherRouter);
router.use('/news', newsRouter);

router.get('/', (req, res) => res.json({ ok: true, msg: 'API root' }));

module.exports = router;
