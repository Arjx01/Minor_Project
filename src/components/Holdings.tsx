import React from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function Holdings() {
  const { user } = useAuth();
  const demo = [
    { symbol: 'BTC', qty: 0.12, avg: 40000 },
    { symbol: 'ETH', qty: 1.3, avg: 2500 },
  ];
  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold">Holdings</h2>
      <p className="text-sm text-gray-600 mt-2">Your current holdings (demo data).</p>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {demo.map(d => (
          <div key={d.symbol} className="bg-white dark:bg-gray-800 rounded p-4 border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{d.symbol}</p>
                <p className="text-xs text-gray-500">Avg Price: ${d.avg}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{d.qty}</p>
                <p className="text-xs text-gray-500">Qty</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
