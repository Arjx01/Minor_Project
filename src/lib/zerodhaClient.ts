/**
 * Placeholder Zerodha (Kite Connect) client wrapper.
 * This file provides client-side helpers that call your backend endpoints.
 *
 * SECURITY: Do NOT put API secret/key on the frontend. Store keys on the server (backend/api/zerodha)
 * and expose only necessary endpoints (auth redirect, order creation, positions retrieval).
 *
 * Steps to fully enable:
 * 1. Provide Kite API key & secret on server-side (backend/.env or secrets manager)
 * 2. Implement server endpoints (examples provided under backend/api/zerodha)
 * 3. Wire OAuth login flow: redirect user to Kite login via backend, handle callback to get access token
 *
 * The functions below are frontend wrappers which call those backend endpoints.
 */

export async function kiteLogin() {
  // opens backend endpoint to start the OAuth flow
  window.location.href = '/api/zerodha/login';
}

export async function kiteLogout() {
  await fetch('/api/zerodha/logout', { method: 'POST' });
  return true;
}

export async function fetchOrders() {
  const res = await fetch('/api/zerodha/orders');
  return res.ok ? res.json() : { orders: [] };
}

export async function fetchPositions() {
  const res = await fetch('/api/zerodha/positions');
  return res.ok ? res.json() : { positions: [] };
}

export async function placeOrder(payload:{symbol:string, quantity:number, side:'BUY'|'SELL', order_type?:string, product?:string, price?:number}) {
  const res = await fetch('/api/zerodha/order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export async function fetchOHLC(symbol:string, timeframe:string='1day', days:number=7) {
  // Calls backend which should fetch OHLC from Zerodha or other market data provider.
  const res = await fetch(`/api/zerodha/ohlc?symbol=${encodeURIComponent(symbol)}&days=${days}&timeframe=${timeframe}`);
  if (res.ok) return res.json();
  return { data: [] };
}
