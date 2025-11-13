import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Activity,
  Bell,
  RefreshCw,
  ChevronRight,
  Zap
} from 'lucide-react';
import StockCard from './StockCard';
import MarketOverview from './MarketOverview';
import AIInsights from './AIInsights';

// Mock data for Indian stocks
const mockStocks = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', price: 2456.75, change: 24.30, changePercent: 1.0 },
  { symbol: 'TCS', name: 'Tata Consultancy Services', price: 3842.50, change: -18.25, changePercent: -0.47 },
  { symbol: 'HDFCBANK', name: 'HDFC Bank', price: 1678.90, change: 12.45, changePercent: 0.75 },
  { symbol: 'INFY', name: 'Infosys', price: 1456.30, change: 8.70, changePercent: 0.60 },
  { symbol: 'ICICIBANK', name: 'ICICI Bank', price: 987.65, change: -5.80, changePercent: -0.58 },
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever', price: 2567.45, change: 15.20, changePercent: 0.60 }
];

const mockAlerts = [
  { id: 1, message: 'RELIANCE crossed ₹2450 resistance level', time: '2 min ago', type: 'bullish' },
  { id: 2, message: 'TCS showing bearish divergence on RSI', time: '15 min ago', type: 'bearish' },
  { id: 3, message: 'NIFTY 50 approaching key support at 19800', time: '1 hour ago', type: 'neutral' }
];

export default function Dashboard() {
  const [refreshing, setRefreshing] = useState(false);
  const [marketData, setMarketData] = useState({
    nifty: { value: 19847.30, change: 0.85 },
    sensex: { value: 66707.20, change: 0.92 }
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Trading Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Welcome back! Here's your market overview
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Market Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">NIFTY 50</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {marketData.nifty.value.toLocaleString('en-IN')}
              </p>
              <div className="flex items-center mt-1">
                <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600 dark:text-green-400">
                  +{marketData.nifty.change}%
                </span>
              </div>
            </div>
            <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-lg">
              <Activity className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">SENSEX</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {marketData.sensex.value.toLocaleString('en-IN')}
              </p>
              <div className="flex items-center mt-1">
                <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600 dark:text-green-400">
                  +{marketData.sensex.change}%
                </span>
              </div>
            </div>
            <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-lg">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Portfolio Value</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                ₹2,45,678
              </p>
              <div className="flex items-center mt-1">
                <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600 dark:text-green-400">
                  +₹12,456 (5.3%)
                </span>
              </div>
            </div>
            <div className="bg-purple-100 dark:bg-purple-900/30 p-3 rounded-lg">
              <DollarSign className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Alerts</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {mockAlerts.length}
              </p>
              <div className="flex items-center mt-1">
                <Bell className="h-4 w-4 text-blue-500 mr-1" />
                <span className="text-sm text-blue-600 dark:text-blue-400">
                  2 new today
                </span>
              </div>
            </div>
            <div className="bg-orange-100 dark:bg-orange-900/30 p-3 rounded-lg">
              <Bell className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Watchlist */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Your Watchlist
              </h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {mockStocks.map((stock) => (
                  <StockCard key={stock.symbol} stock={stock} />
                ))}
              </div>
            </div>
          </div>

          {/* AI Insights */}
          <div className="mt-8">
            <AIInsights />
          </div>
        </div>

        {/* Right Column - Alerts & Market Overview */}
        <div className="space-y-6">
          {/* Recent Alerts */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Recent Alerts
              </h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {mockAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50"
                  >
                    <div className={`p-1 rounded-full ${
                      alert.type === 'bullish' ? 'bg-green-100 dark:bg-green-900/30' :
                      alert.type === 'bearish' ? 'bg-red-100 dark:bg-red-900/30' :
                      'bg-yellow-100 dark:bg-yellow-900/30'
                    }`}>
                      <Zap className={`h-3 w-3 ${
                        alert.type === 'bullish' ? 'text-green-600' :
                        alert.type === 'bearish' ? 'text-red-600' :
                        'text-yellow-600'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900 dark:text-white">
                        {alert.message}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {alert.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <button className="w-full mt-4 text-center text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium">
                View All Alerts
              </button>
            </div>
          </div>

          {/* Market Overview */}
          <MarketOverview />
        </div>
      </div>
    </div>
  );
}