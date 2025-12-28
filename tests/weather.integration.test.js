const request = require('supertest');
const express = require('express');
const routes = require('../routes');

jest.mock('../utils/http');
const http = require('../utils/http');

const app = express();
app.use(express.json());
app.use('/api', routes);

describe('Weather integration (mocked HTTP)', () => {
  beforeAll(() => {
    process.env.OPENWEATHER_API_KEY = 'dummy';
  });
  afterAll(() => {
    delete process.env.OPENWEATHER_API_KEY;
    jest.resetAllMocks();
  });

  test('successful current weather returns data', async () => {
    http.get.mockResolvedValue({ data: { weather: [{ description: 'Sunny' }], main: { temp: 20 } } });
    const res = await request(app).get('/api/weather/current').query({ q: 'London' });
    expect(res.statusCode).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.data).toHaveProperty('weather');
  });

  test('cached response used for weather', async () => {
    http.get.mockResolvedValueOnce({ data: { weather: [{ description: 'Cached' }], main: { temp: 22 } } });
    const r1 = await request(app).get('/api/weather/current').query({ q: 'CacheCity' });
    expect(r1.body.source).toBe('openweather');
    const r2 = await request(app).get('/api/weather/current').query({ q: 'CacheCity' });
    expect(r2.body.source).toBe('cache');
  });
});