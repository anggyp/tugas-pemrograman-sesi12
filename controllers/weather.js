const axios = require('../utils/http');
const Joi = require('joi');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 30 }); // cache 30s for weather

const schema = Joi.object({
  q: Joi.string().min(1).required(),
  units: Joi.string().valid('metric','imperial').default('metric')
});

exports.currentWeather = async (req, res, next) => {
  try {
    const { error, value } = schema.validate(req.query);
    if (error) return res.status(400).json({ ok: false, error: error.message });

    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey) return res.status(500).json({ ok: false, error: 'OPENWEATHER_API_KEY not configured' });

    const cacheKey = `weather:${value.q}:${value.units}`;
    const cached = cache.get(cacheKey);
    if (cached) return res.json({ ok: true, source: 'cache', data: cached });

    const resp = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
      params: { q: value.q, appid: apiKey, units: value.units }
    });

    cache.set(cacheKey, resp.data);
    res.json({ ok: true, source: 'openweather', data: resp.data });
  } catch (err) {
    next(err);
  }
};
