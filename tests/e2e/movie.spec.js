const { test, expect } = require('@playwright/test');

// Simple e2e: intercept network for /api/tmdb/search and return mock results
test('movie search UI shows results', async ({ page }) => {
  await page.route('**/api/tmdb/search**', route => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, data: { results: [{ title: 'E2E Movie', release_date: '2021-01-01', overview: 'Mocked.' }] } })
    });
  });

  await page.goto('http://localhost:3000/movie.html');
  await page.fill('#q', 'anything');
  await page.click('button[type="submit"]');
  await page.waitForSelector('.movie');
  const text = await page.textContent('.movie');
  expect(text).toContain('E2E Movie');
});