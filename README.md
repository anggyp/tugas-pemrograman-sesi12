# Movie Search TMDB (Demo)

Simple Express server demonstrating access to public APIs (TMDB, OpenWeatherMap, NewsAPI) with input validation and centralized error handling.

## Endpoints

- GET /api/tmdb/search?query=Inception&page=1
- GET /api/weather/current?q=London&units=metric
- GET /api/news/top?country=us

## Setup

1. Copy `.env.example` to `.env` and set your API keys.
2. Install deps: `npm install`
3. Run: `npm run dev` (requires `nodemon`) or `npm start`

## Notes
- Input query parameters validated using `Joi` (bad input returns HTTP 400 with `{ ok:false, error }`).
- Missing API keys return HTTP 500 with `{ ok:false, error }`.
- External requests use a shared HTTP client with a simple retry mechanism.
- TMDB responses are cached for 60 seconds to reduce API traffic.
- Rate limiting is applied: 60 requests/min per IP on `/api/`.
- Errors are logged with `winston` and handled by a centralized error middleware.

## Example responses

- Validation error (missing `query`):

  HTTP 400
  {
    "ok": false,
    "error": "\"query\" is required"
  }

- Missing API key:

  HTTP 500
  {
    "ok": false,
    "error": "TMDB_API_KEY not configured"
  }

## Frontend
Open `public/movie.html` in a browser (or visit `http://localhost:3000/movie.html`) to use a simple search UI that calls the backend.

## E2E (Playwright)
- Install dev deps: `npm install`
- Install browsers: `npx playwright install` (note: requires sufficient disk space for browser binaries)
- Run e2e: `npm run test:e2e`

The e2e test intercepts `/api/tmdb/search` and validates that results are shown in the UI. If you don't have space to install browser binaries locally, CI (GitHub Actions) runs the e2e job automatically on push/PR.
