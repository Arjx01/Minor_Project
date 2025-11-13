import { useState } from 'react';
import Terminal from './Terminal';
import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, Globe } from 'lucide-react';

const marketData = [
  { name: 'NIFTY IT', value: 32456.75, change: 1.24, positive: true },
  { name: 'NIFTY BANK', value: 45123.80, change: -0.65, positive: false },
  { name: 'NIFTY AUTO', value: 15678.90, change: 2.15, positive: true },
  { name: 'NIFTY PHARMA', value: 12890.45, change: 0.89, positive: true }
];

export default function MarketOverview() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [fullscreenSymbol, setFullscreenSymbol] = useState<string | null>(null);
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center">
          <Globe className="h-5 w-5 text-blue-600 mr-2" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Sector Overview
          </h2>
        </div>
      </div>
      <div className="p-6">
        <div className="space-y-4">
          {marketData.map((sector) => (
            <div key={sector.name} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${
                  sector.positive ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'
                }`}>
                  {sector.positive ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {sector.name}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    ₹{sector.value.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
              <div className={`text-sm font-medium ${
                sector.positive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
                {sector.positive ? '+' : ''}{sector.change}%
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
          <div className="flex items-center space-x-2">
            <DollarSign className="h-5 w-5 text-blue-600" />
            <p className="text-sm font-medium text-blue-900 dark:text-blue-200">
              Market Sentiment: Bullish
            </p>
          </div>
          <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
            Strong buying interest across IT and Auto sectors
          </p>
        </div>
      </div>
    </div>
  );
}