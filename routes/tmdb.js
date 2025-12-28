const express = require('express');
const router = express.Router();
const tmdbController = require('../controllers/tmdb');

router.get('/search', tmdbController.searchMovie);

module.exports = router;
