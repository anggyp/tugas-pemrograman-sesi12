const request = require('supertest');
const express = require('express');
const routes = require('../routes');

jest.mock('../utils/http');
const http = require('../utils/http');

const app = express();
app.use(express.json());
app.use('/api', routes);

describe('News integration (mocked HTTP)', () => {
  const newsController = require('../controllers/news');

  beforeEach(() => {
    process.env.NEWSAPI_KEY = 'dummy';
    newsController._clearCache();
  });
  afterEach(() => {
    delete process.env.NEWSAPI_KEY;
    jest.resetAllMocks();
    newsController._clearCache();
  });

  test('top headlines returns data', async () => {
    http.get.mockResolvedValue({ data: { articles: [{ title: 'Headline' }] } });
    const res = await request(app).get('/api/news/top').query({ country: 'us' });
    expect(res.statusCode).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.data).toHaveProperty('articles');
  });

  test('cached response used for news', async () => {
    http.get.mockResolvedValueOnce({ data: { articles: [{ title: 'Cached Headline' }] } });
    const r1 = await request(app).get('/api/news/top').query({ country: 'us' });
    expect(r1.body.source).toBe('newsapi');
    const r2 = await request(app).get('/api/news/top').query({ country: 'us' });
    expect(r2.body.source).toBe('cache');
  });
});