# Project Bullzye (Finished Product)

## Running locally
Backend:
```bash
pip install -r backend/requirements_prod.txt
uvicorn backend.app_prod:asgi_app --reload
```

Frontend:
```bash
cd frontend
npm install
npm run dev
```

## Running with Docker
```bash
docker-compose up --build
```


## Zerodha (Kite Connect) Integration (placeholder)

This repository includes a demo backend at `backend/api/zerodha/server.js` which contains
placeholder endpoints for OAuth login, orders, positions and OHLC data. To enable:

1. Create a `.env` in `backend/` with `KITE_API_KEY`, `KITE_API_SECRET`, `CALLBACK_URL`.
2. Install backend deps: `cd backend && npm i`.
3. Start server: `npm start` and ensure frontend proxies `/api/zerodha/*` to backend (or configure CORS).

Note: Do NOT store API secrets in the frontend. Use server-side SDK to handle authentication and order placement.
