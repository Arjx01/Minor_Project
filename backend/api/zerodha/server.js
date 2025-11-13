/*
 * Example Zerodha placeholder backend endpoints (Express)
 * - /api/zerodha/login  -> redirect to Kite Connect login page (start OAuth)
 * - /api/zerodha/callback -> handle Kite Connect callback, exchange request_token for access_token
 * - /api/zerodha/orders -> return demo or proxy orders from Kite Connect (needs server-side SDK)
 * - /api/zerodha/positions -> return demo positions or proxy positions
 * - /api/zerodha/ohlc -> return OHLC data (proxy to Zerodha historical or external provider)
 *
 * To enable:
 * 1) npm install express cors body-parser kiteconnect dotenv
 * 2) configure .env with KITE_API_KEY, KITE_API_SECRET, CALLBACK_URL
 * 3) run node server.js (or use docker)
 *
 * NOTE: This file is a **demo skeleton** and intentionally uses demo values. Implement proper secret management and auth flow.
 */

const express = require('express');
const fetch = require('node-fetch');
const bodyParser = require('body-parser');
const app = express();
app.use(bodyParser.json());

// demo storage (in-memory)
let demoOrders = [
  { order_id: 'D-1001', symbol: 'NIFTY', quantity: 75, side: 'BUY', status: 'COMPLETE' }
];

app.get('/api/zerodha/login', (req, res) => {
  // Redirect to Kite Connect login. On your server, you should generate a login URL using KiteConnect library.
  // Example (server-side): const loginUrl = kite.getLoginURL();
  res.send('This endpoint should redirect users to Kite Connect login. Implement server-side using kiteconnect SDK.');
});

app.get('/api/zerodha/logout', (req, res) => {
  // clear session cookie, etc.
  res.json({ ok: true });
});

app.get('/api/zerodha/orders', (req, res) => {
  // In production, call Kite Connect's orders endpoint with your access token and return the data.
  res.json(demoOrders);
});

app.get('/api/zerodha/positions', (req, res) => {
  // Proxy Kite positions or return demo
  res.json([{ tradingsymbol: 'NIFTY', qty: 75, pnl: 1200 }]);
});

app.post('/api/zerodha/order', (req, res) => {
  // This should place orders via Kite Connect; here we store a demo order
  const { symbol, quantity, side } = req.body;
  const order = { order_id: 'D-'+(1000+demoOrders.length+1), symbol, quantity, side, status: 'PENDING' };
  demoOrders.push(order);
  res.json({ ok: true, order });
});

app.get('/api/zerodha/ohlc', async (req, res) => {
  const { symbol='NIFTY', days=7 } = req.query;
  // In production, fetch OHLC from Zerodha historical/candle endpoints or a market data provider.
  // For demo, return empty array or sample points.
  res.json({ data: [] });
});

// basic server start (only when running this file directly)
if (require.main === module) {
  const port = process.env.PORT || 4000;
  app.listen(port, () => console.log('Zerodha demo API running on', port));
}

module.exports = app;
