# Movie App

A React movie discovery app that uses the TMDB API and Google Gemini to build a richer browsing experience. It lets users explore top-rated movies, open detailed movie pages, manage a watchlist, and save like/dislike preferences that power personalized recommendations.

## Features

- Browse top-rated movies and curated catalogue sections.
- View full movie details on a dedicated page.
- Add and remove movies from a persistent watchlist.
- Like and dislike movies to influence recommendation results.
- Generate AI-assisted recommendations with Gemini, with a fallback recommendation flow if AI output is unavailable.
- Keep watchlist and preference data in local storage.

## Tech Stack

- React
- React Router
- TMDB API
- Google Generative AI
- React Slick / Swiper / React Player and related UI packages

## Setup

1. Install dependencies.

```sh
npm install
```

2. Create a local `.env` file.

```sh
copy .env.example .env
```

3. Add your own API keys to `.env`.

```env
REACT_APP_TMDB_API_KEY=your_tmdb_api_key_here
REACT_APP_GEMINI_API_KEY=your_gemini_api_key_here
```

4. Start the development server.

```sh
npm start
```

## Available Scripts

- `npm start` - runs the app in development mode.
- `npm run build` - creates a production build.
- `npm test` - runs the test suite.
- `npm run deploy` - deploys the production build with `gh-pages`.

## Project Structure

- `src/App.js` - application routing and shared state.
- `src/components/mainContent.js` - home page content, API fetches, and recommendations.
- `src/components/movieDetail.js` - movie detail view.
- `src/components/WatchListPage.js` - watchlist management.

## Environment Variables

The app expects the following variables at runtime:

- `REACT_APP_TMDB_API_KEY`
- `REACT_APP_GEMINI_API_KEY`

Never commit real API keys to the repository. Use `.env.example` as the template for local setup.

