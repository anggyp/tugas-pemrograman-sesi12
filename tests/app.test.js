const request = require('supertest');
const express = require('express');
const routes = require('../routes');

const app = express();
app.use(express.json());
app.use('/api', routes);

describe('API validation and error handling', () => {
  test('tmdb search without query returns 400', async () => {
    const res = await request(app).get('/api/tmdb/search');
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('ok', false);
  });

  test('weather current without q returns 400', async () => {
    const res = await request(app).get('/api/weather/current');
    expect(res.statusCode).toBe(400);
  });

  test('news top returns 200 even without API key? handles missing key with 500', async () => {
    const res = await request(app).get('/api/news/top');
    expect([200, 500]).toContain(res.statusCode);
  });
});
