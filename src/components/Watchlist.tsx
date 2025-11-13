import React, { useEffect, useState } from 'react';

export default function Watchlist() {
  const [list, setList] = useState(['bitcoin','ethereum','ripple']);
  const [prices, setPrices] = useState<any>({});

  useEffect(()=> {
    const fetchPrices = async () => {
      try {
        const ids = list.join('%2C');
        const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`);
        const data = await res.json();
        setPrices(data);
      } catch(e){}
    };
    fetchPrices();
    const id = setInterval(fetchPrices, 60000);
    return ()=>clearInterval(id);
  }, [list]);

  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold">Watchlist</h2>
      <p className="text-sm text-gray-600 mt-2">Quick view of symbols you follow.</p>
      <div className="mt-4 space-y-2">
        {list.map(s => (
          <div key={s} className="bg-white dark:bg-gray-800 rounded p-3 border flex items-center justify-between">
            <div>
              <p className="font-medium">{s.toUpperCase()}</p>
              <p className="text-xs text-gray-500">{prices[s]?.usd ? `$${prices[s].usd}` : 'loading'}</p>
            </div>
            <div>
              <button className="text-xs px-2 py-1 rounded bg-blue-600 text-white">Chart</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
