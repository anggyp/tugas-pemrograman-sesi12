const axios = require('../utils/http');
const Joi = require('joi');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 120 }); // cache 2 minutes for news

const schema = Joi.object({
  country: Joi.string().length(2).default('us')
});

exports.topHeadlines = async (req, res, next) => {
  try {
    const { error, value } = schema.validate(req.query);
    if (error) return res.status(400).json({ ok: false, error: error.message });

    const apiKey = process.env.NEWSAPI_KEY;
    if (!apiKey) return res.status(500).json({ ok: false, error: 'NEWSAPI_KEY not configured' });

    const cacheKey = `news:${value.country}`;
    const cached = cache.get(cacheKey);
    if (cached) return res.json({ ok: true, source: 'cache', data: cached });

    const resp = await axios.get('https://newsapi.org/v2/top-headlines', {
      params: { apiKey: apiKey, country: value.country }
    });

    cache.set(cacheKey, resp.data);
    res.json({ ok: true, source: 'newsapi', data: resp.data });
  } catch (err) {
    next(err);
  }
};

// exported for tests to clear cache
exports._clearCache = () => cache.flushAll();
