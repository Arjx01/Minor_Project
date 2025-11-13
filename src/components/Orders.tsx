import React from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function Orders() {
  const [orders, setOrders] = React.useState<any[]>([]);
  React.useEffect(()=>{
    (async ()=>{
      try{ const res = await fetch('/api/zerodha/orders'); if(res.ok) setOrders(await res.json()); }catch(e){}
    })();
  },[]);

  const { user } = useAuth();
  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold">Orders</h2>
      <p className="text-sm text-gray-600 mt-2">List of executed and pending orders (demo).</p>
      <div className="mt-4 bg-white dark:bg-gray-800 rounded p-4 border">
        <table className="min-w-full text-sm">
          <thead><tr><th>Order ID</th><th>Symbol</th><th>Qty</th><th>Side</th><th>Status</th></tr></thead>
          <tbody>{orders.map(o=> (<tr key={o.order_id}><td className="px-2 py-1">{o.order_id}</td><td className="px-2 py-1">{o.symbol}</td><td className="px-2 py-1">{o.quantity}</td><td className="px-2 py-1">{o.side}</td><td className="px-2 py-1">{o.status}</td></tr>))}</tbody>
        </table>
        <p className="text-sm">No live orders yet. When integrated with a broker (Zerodha), orders placed will appear here.</p>
      </div>
    </div>
  );
}
