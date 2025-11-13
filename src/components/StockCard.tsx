import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

interface StockCardProps {
  stock: Stock;
}

export default function StockCard({ stock }: StockCardProps) {
  const isPositive = stock.change >= 0;

  return (
    <div className="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer">
      <div className="flex items-center space-x-4">
        <div className={`p-2 rounded-lg ${
          isPositive ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'
        }`}>
          {isPositive ? (
            <TrendingUp className="h-5 w-5 text-green-600" />
          ) : (
            <TrendingDown className="h-5 w-5 text-red-600" />
          )}
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">
            {stock.symbol}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 truncate max-w-48">
            {stock.name}
          </p>
        </div>
      </div>

      <div className="text-right">
        <p className="font-semibold text-gray-900 dark:text-white">
          ₹{stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </p>
        <div className={`flex items-center justify-end space-x-1 ${
          isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
        }`}>
          <span className="text-sm font-medium">
            {isPositive ? '+' : ''}₹{Math.abs(stock.change).toFixed(2)}
          </span>
          <span className="text-sm">
            ({isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%)
          </span>
        </div>
      </div>
    </div>
  );
}