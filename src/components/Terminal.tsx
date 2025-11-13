import React, { useEffect, useRef, useState } from 'react';
import { createChart, CrosshairMode } from 'lightweight-charts';
import { ChevronDown } from 'lucide-react';

interface Props {
  symbol: string;
  onClose?: () => void;
}

export default function Terminal({ symbol, onClose }: Props) {
  const [isFull, setIsFull] = useState(false);
  const [orderQty, setOrderQty] = useState(0);
  const [orderSide, setOrderSide] = useState<'BUY'|'SELL'>('BUY');
  const [placing, setPlacing] = useState(false);

  const placeOrder = async () => {
    try {
      setPlacing(true);
      const res = await fetch('/api/zerodha/order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ symbol, quantity: orderQty, side: orderSide }) });
      const data = await res.json();
      alert('Order response: ' + JSON.stringify(data));
    } catch(e:any){ alert('Order failed: '+e.message); }
    finally{ setPlacing(false); }
  }
  const chartRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState('loading');
  const chartInstance = useRef<any>(null);
  const candleSeries = useRef<any>(null);
  const [interval, setIntervalState] = useState<number>(7);

  useEffect(() => {
    if (!chartRef.current) return;
    chartInstance.current = createChart(chartRef.current, {
      width: chartRef.current.clientWidth,
      height: 400,
      layout: { backgroundColor: 'transparent' },
      crosshair: { mode: CrosshairMode.Normal },
    });
    candleSeries.current = chartInstance.current.addCandlestickSeries();
    const handleResize = () => chartInstance.current.applyOptions({ width: chartRef.current!.clientWidth });
    window.addEventListener('resize', handleResize);
    return (
    <div className={isFull ? 'fixed inset-0 z-50 p-6 bg-white dark:bg-gray-900 overflow-auto' : ''}>
      ) => {
      window.removeEventListener('resize', handleResize);
      try { chartInstance.current.remove(); } catch(e) {}
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    const fetchOHLC = async () => {
      setStatus('loading');
      try {
        const id = symbol;
        const url = `https://api.coingecko.com/api/v3/coins/${id}/ohlc?vs_currency=usd&days=${interval}`;
        const res = await fetch(url);
        const data = await res.json();
        const formatted = data.map((d: any) => ({
          time: Math.floor(d[0] / 1000),
          open: d[1],
          high: d[2],
          low: d[3],
          close: d[4],
        }));
        if (mounted && candleSeries.current) {
          candleSeries.current.setData(formatted);
          setStatus('ready');
        }
      } catch (e:any) {
        setStatus('error');
      }
    };
    fetchOHLC();
    const id = setInterval(fetchOHLC, 30000);
    return (
    <div className={isFull ? 'fixed inset-0 z-50 p-6 bg-white dark:bg-gray-900 overflow-auto' : ''}>
      ) => { mounted = false; clearInterval(id); };
  }, [symbol, interval]);

  return (
    <div className={isFull ? 'fixed inset-0 z-50 p-6 bg-white dark:bg-gray-900 overflow-auto' : ''}>
      
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
            <ChevronDown className="h-4 w-4" />
          </button>
          <h3 className="text-sm font-semibold">Terminal — {symbol.toUpperCase()}</h3>
          <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">({status})</span>
        </div>
        <div className="flex items-center space-x-2">
          <label className="text-xs">Range:</label>
          <select value={interval} onChange={(e)=>setIntervalState(Number(e.target.value))} className="text-sm p-1 rounded border bg-white dark:bg-gray-800">
            <option value={1}>1 day</option>
            <option value={7}>7 days</option>
            <option value={14}>14 days</option>
            <option value={30}>30 days</option>
          </select>
        </div>
      <div className="flex items-center space-x-2">
          <button onClick={()=>setIsFull(v=>!v)} className="text-xs px-2 py-1 rounded border">{isFull ? 'Exit Full' : 'Full Screen'}</button>
        </div>
      </div>
      <div ref={chartRef} style={{ width: '100%', height: 400 }} />
      <p className="text-xs text-gray-500 mt-2">Candlestick data from CoinGecko (demo). For NSE/Nifty, connect a broker feed (Zerodha/others).</p>
    
      { /* Order entry */ }
      <div className="mt-4 bg-gray-50 dark:bg-gray-800 p-3 rounded">
        <div className="flex items-center space-x-2">
          <input type="number" value={orderQty} onChange={(e)=>setOrderQty(Number(e.target.value))} placeholder="Qty" className="p-2 rounded border w-24 bg-white dark:bg-gray-900" />
          <select value={orderSide} onChange={(e:any)=>setOrderSide(e.target.value)} className="p-2 rounded border bg-white dark:bg-gray-900">
            <option value="BUY">BUY</option>
            <option value="SELL">SELL</option>
          </select>
          <button disabled={placing || orderQty<=0} onClick={placeOrder} className="px-3 py-1 rounded bg-green-600 text-white">Place Order</button>
        </div>
      </div>
    </div>
  );
}
