import React, { useEffect, useState } from 'react';

export default function TrendingSectors() {
  const [cats, setCats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    const fetchCats = async () => {
      try {
        const res = await fetch('https://api.coingecko.com/api/v3/coins/categories');
        const data = await res.json();
        setCats(data.slice(0,8));
      } catch(e){}
      setLoading(false);
    };
    fetchCats();
  },[]);

  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold">Trending Sectors (Live)</h2>
      <p className="text-sm text-gray-600 mt-2">Sector-level snapshot from CoinGecko categories (demo for sectors/themes).</p>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? <p>Loading...</p> : cats.map(c => (
          <div key={c.id} className="bg-white dark:bg-gray-800 rounded p-4 border">
            <p className="font-medium">{c.name}</p>
            <p className="text-xs text-gray-500 mt-1">{c.market_cap_change_24h_percentage?.toFixed?.(2) ?? '—'}% (24h)</p>
            <p className="text-xs text-gray-500 mt-2">{c.top_3_coins?.join?.(', ') ?? ''}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
