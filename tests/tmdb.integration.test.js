const request = require('supertest');
const express = require('express');
const routes = require('../routes');

jest.mock('../utils/http');
const http = require('../utils/http');

const app = express();
app.use(express.json());
app.use('/api', routes);

describe('TMDB integration (mocked HTTP)', () => {
  beforeAll(() => {
    process.env.TMDB_API_KEY = 'dummy';
  });

  afterAll(() => {
    delete process.env.TMDB_API_KEY;
    jest.resetAllMocks();
  });

  test('successful search returns results', async () => {
    http.get.mockResolvedValue({ data: { results: [{ title: 'Mock Movie', release_date: '2020-01-01' }] } });
    const res = await request(app).get('/api/tmdb/search').query({ query: 'mock' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('ok', true);
    expect(res.body.data.results[0]).toHaveProperty('title', 'Mock Movie');
  });

  test('cached response used on second request', async () => {
    // first call sets cache
    http.get.mockResolvedValueOnce({ data: { results: [{ title: 'Cached Movie' }] } });
    const r1 = await request(app).get('/api/tmdb/search').query({ query: 'cacheit' });
    expect(r1.body.source).toBe('tmdb');

    // second call should return from cache and not call http.get
    const r2 = await request(app).get('/api/tmdb/search').query({ query: 'cacheit' });
    expect(r2.body.source).toBe('cache');
  });
});