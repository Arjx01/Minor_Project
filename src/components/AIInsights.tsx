import React, { useState, useEffect } from 'react';
import { Brain, Lightbulb, TrendingUp, Target, Clock, RefreshCw } from 'lucide-react';

const aiInsights = [
  {
    id: 1,
    type: 'bullish',
    title: 'Strong Technical Setup',
    stock: 'RELIANCE',
    message: 'RELIANCE is showing a classic breakout pattern above ₹2400 with strong volume. RSI indicates healthy momentum without overbought conditions.',
    confidence: 85,
    timeframe: '1-2 weeks',
    action: 'Consider entry on any pullback to ₹2420-2430 range'
  },
  {
    id: 2,
    type: 'bearish',
    title: 'Divergence Alert',
    stock: 'TCS',
    message: 'TCS is showing bearish divergence on hourly charts. Price is making higher highs but momentum indicators are declining.',
    confidence: 72,
    timeframe: '2-3 days',
    action: 'Consider booking profits or tightening stop losses'
  },
  {
    id: 3,
    type: 'neutral',
    title: 'Consolidation Phase',
    stock: 'NIFTY 50',
    message: 'NIFTY 50 is consolidating in a tight range. Break above 19900 or below 19750 will determine next directional move.',
    confidence: 68,
    timeframe: '1 week',
    action: 'Wait for breakout confirmation before taking positions'
  }
];

export default function AIInsights() {
  const [refreshing, setRefreshing] = useState(false);
  const [insights, setInsights] = useState(aiInsights);

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    setRefreshing(false);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="bg-purple-100 dark:bg-purple-900/30 p-2 rounded-lg mr-3">
              <Brain className="h-5 w-5 text-purple-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              AI Market Insights
            </h2>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center px-3 py-1.5 text-sm bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 mr-1 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Analyzing...' : 'Refresh'}
          </button>
        </div>
      </div>

      <div className="p-6">
        {refreshing ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-4">
                AI is analyzing market patterns...
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {insights.map((insight) => (
              <div key={insight.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <div className={`p-1.5 rounded-full ${
                      insight.type === 'bullish' ? 'bg-green-100 dark:bg-green-900/30' :
                      insight.type === 'bearish' ? 'bg-red-100 dark:bg-red-900/30' :
                      'bg-yellow-100 dark:bg-yellow-900/30'
                    }`}>
                      {insight.type === 'bullish' ? (
                        <TrendingUp className="h-4 w-4 text-green-600" />
                      ) : insight.type === 'bearish' ? (
                        <TrendingUp className="h-4 w-4 text-red-600 rotate-180" />
                      ) : (
                        <Target className="h-4 w-4 text-yellow-600" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {insight.title}
                      </h3>
                      <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                        {insight.stock}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Clock className="h-3 w-3 mr-1" />
                      {insight.timeframe}
                    </div>
                    <div className={`text-sm font-medium mt-1 ${
                      insight.confidence >= 80 ? 'text-green-600 dark:text-green-400' :
                      insight.confidence >= 60 ? 'text-yellow-600 dark:text-yellow-400' :
                      'text-red-600 dark:text-red-400'
                    }`}>
                      {insight.confidence}% confidence
                    </div>
                  </div>
                </div>

                <p className="text-gray-700 dark:text-gray-300 text-sm mb-3">
                  {insight.message}
                </p>

                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                  <div className="flex items-start space-x-2">
                    <Lightbulb className="h-4 w-4 text-blue-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-blue-900 dark:text-blue-200">
                        AI Recommendation:
                      </p>
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        {insight.action}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg border border-purple-200 dark:border-purple-700">
          <div className="flex items-center space-x-2 mb-2">
            <Brain className="h-5 w-5 text-purple-600" />
            <p className="text-sm font-medium text-purple-900 dark:text-purple-200">
              AI Performance Today
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-lg font-bold text-purple-600 dark:text-purple-400">87%</p>
              <p className="text-xs text-purple-700 dark:text-purple-300">Accuracy</p>
            </div>
            <div>
              <p className="text-lg font-bold text-green-600 dark:text-green-400">12</p>
              <p className="text-xs text-purple-700 dark:text-purple-300">Insights</p>
            </div>
            <div>
              <p className="text-lg font-bold text-blue-600 dark:text-blue-400">₹2.3L</p>
              <p className="text-xs text-purple-700 dark:text-purple-300">Profit Potential</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}