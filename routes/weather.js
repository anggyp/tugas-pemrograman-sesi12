const express = require('express');
const router = express.Router();
const weatherController = require('../controllers/weather');

router.get('/current', weatherController.currentWeather);

module.exports = router;
