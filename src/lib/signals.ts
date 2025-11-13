export function simpleMarketSignal(prices: number[]) {
  if (!prices || prices.length < 6) return { signal: 'neutral', details: '' };
  const last = prices[prices.length-1];
  const sma5 = prices.slice(-6,-1).reduce((a,b)=>a+b,0)/5;
  const signal = last > sma5 ? 'bull' : 'bear';
  const details = `Last: ${last.toFixed(2)}, SMA5: ${sma5.toFixed(2)}`;
  return { signal, details };
}
