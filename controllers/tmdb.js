const axios = require('../utils/http');
const Joi = require('joi');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 60 }); // cache for 60 seconds

const searchSchema = Joi.object({
  query: Joi.string().min(1).required(),
  page: Joi.number().integer().min(1).default(1)
});

exports.searchMovie = async (req, res, next) => {
  try {
    const { error, value } = searchSchema.validate(req.query);
    if (error) return res.status(400).json({ ok: false, error: error.message });

    const { query, page } = value;
    const apiKey = process.env.TMDB_API_KEY;
    if (!apiKey) return res.status(500).json({ ok: false, error: 'TMDB_API_KEY not configured' });

    const cacheKey = `tmdb:${query}:${page}`;
    const cached = cache.get(cacheKey);
    if (cached) return res.json({ ok: true, source: 'cache', data: cached });

    const resp = await axios.get('https://api.themoviedb.org/3/search/movie', {
      params: { api_key: apiKey, query, page }
    });

    cache.set(cacheKey, resp.data);
    res.json({ ok: true, source: 'tmdb', data: resp.data });
  } catch (err) {
    next(err);
  }
};
