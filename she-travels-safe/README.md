# She Travels Safe ✈️

**AI-powered safety ratings for solo female travellers** — honest, warm, practical.

Built with **React + Vite** on the frontend and **Node.js + Express** on the backend, powered by Claude AI.

---

## 🚀 Quick Start

### 1. Clone & install

```bash
cd she-travels-safe
npm install
cd frontend && npm install && cd ..
```

### 2. Set up your API key

```bash
cp .env.example .env
```

Open `.env` and paste your [Anthropic API key](https://console.anthropic.com/):

```
ANTHROPIC_API_KEY=sk-ant-...
PORT=3000
```

### 3. Run locally (development)

```bash
npm run dev
```

This starts **both** the Express backend (port 3000) and the Vite dev server (port 5173) concurrently. The Vite dev server proxies `/api` requests to the Express backend.

Open **http://localhost:5173** — type a destination and hit "Rate My Trip".

### 4. Build for production

```bash
npm run build       # builds the React frontend into frontend/dist
npm start           # starts Express, serves the built frontend
```

Open **http://localhost:3000**.

---

## 📁 Project Structure

```
she-travels-safe/
├── server.js              # Express backend — API proxy, rate limiting
├── package.json           # Root package with dev & build scripts
├── .env.example           # Environment variable template
├── railway.json           # Railway deployment config
├── README.md
└── frontend/
    ├── package.json       # Vite + React dependencies
    ├── vite.config.js     # Vite config with API proxy for dev
    ├── index.html         # HTML entry point
    └── src/
        ├── main.jsx       # React entry point
        ├── App.jsx        # Root component — state & API call logic
        ├── index.css      # All styles (design tokens, layout, components)
        └── components/
            ├── Hero.jsx          # App name + tagline
            ├── SearchBar.jsx     # Destination input + submit
            ├── Spinner.jsx       # Loading state
            ├── ErrorMessage.jsx  # Error display
            ├── ResultsCard.jsx   # Main results layout
            ├── CategoryBar.jsx   # Animated score bar
            ├── SectionBlock.jsx  # Green flags / watch out / tips list
            ├── AreasGrid.jsx     # Best areas / avoid two-column card
            └── Footer.jsx        # Footer
```

---

## 🔧 How It Works

1. User types a destination in the React frontend
2. Frontend sends `POST /api/rate` with `{ "destination": "..." }`
3. Backend validates, applies rate limiting (10 req/IP/hour), then calls Claude
4. Claude returns a structured JSON safety rating
5. Backend parses and forwards the JSON to the frontend
6. React renders an animated results card with category bars, tips, and more

---

## 🛡️ API Endpoints

### `POST /api/rate`

**Request:**
```json
{ "destination": "Lisbon" }
```

**Response (200):**
```json
{
  "destination": "Lisbon, Portugal",
  "overall_score": 8,
  "vibe_check": "Golden-hour vibes, great wine, and you'll feel safe walking home at 2am.",
  "categories": {
    "night_safety": 8,
    "transport": 8,
    "harassment_risk": 7,
    "lgbtq_friendliness": 9,
    "health_access": 8
  },
  "green_flags": ["...", "...", "..."],
  "watch_out_for": ["...", "...", "..."],
  "tips": ["...", "...", "..."],
  "best_areas": "Príncipe Real, Alfama, Santos",
  "avoid": "Martim Moniz late at night, Cais do Sodré bar streets after 3am"
}
```

**Errors:**

| Status | Meaning                      |
| ------ | ---------------------------- |
| 400    | Missing or invalid destination |
| 429    | Rate limit exceeded (10/hr)  |
| 502    | Anthropic API failure        |
| 500    | Unexpected server error      |

---

## 🚢 Deploy to Railway

1. Push your repo to GitHub
2. Connect it to [Railway](https://railway.app)
3. Add the `ANTHROPIC_API_KEY` environment variable in Railway's dashboard
4. Railway will auto-detect the `railway.json`, build the frontend, and start the server

---

## 🛠 Scripts Reference

| Command              | Description                                        |
| -------------------- | -------------------------------------------------- |
| `npm run dev`        | Start backend + Vite dev server concurrently       |
| `npm run dev:server` | Start only the Express backend with nodemon        |
| `npm run dev:client` | Start only the Vite dev server                     |
| `npm run build`      | Build the React frontend to `frontend/dist`        |
| `npm start`          | Start Express in production (serves built frontend)|

---

## License

MIT
