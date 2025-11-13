import React, { useState, useEffect } from 'react';
import { Brain, Lightbulb, TrendingUp, Target, Clock, RefreshCw, Zap, AlertTriangle } from 'lucide-react';

interface AIInsight {
  id: string;
  stock_symbol: string;
  insight_type: 'bullish' | 'bearish' | 'neutral';
  title: string;
  content: string;
  confidence_score: number;
  target_price?: number;
  stop_loss?: number;
  timeframe: string;
  action_recommendation: string;
  created_at: string;
}

const AIInsights: React.FC = () => {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mock insights for demo
  const mockInsights: AIInsight[] = [
    {
      id: '1',
      stock_symbol: 'RELIANCE',
      insight_type: 'bullish',
      title: 'Strong Breakout Above Key Resistance',
      content: 'RELIANCE has broken above the crucial ₹2,400 resistance level with strong volume confirmation. Technical indicators show bullish momentum with RSI at healthy 65 levels, indicating room for further upside. The stock is forming a classic cup and handle pattern.',
      confidence_score: 89,
      target_price: 2650,
      stop_loss: 2380,
      timeframe: '2-4 weeks',
      action_recommendation: 'BUY on any dip to ₹2,420-2,430 range. This offers an excellent risk-reward ratio.',
      created_at: new Date().toISOString()
    },
    {
      id: '2',
      stock_symbol: 'TCS',
      insight_type: 'bearish',
      title: 'Bearish Divergence Signals Caution',
      content: 'TCS is showing bearish divergence on hourly charts where price is making higher highs but momentum indicators are declining. The stock is also facing resistance at ₹3,900 levels. Weak IT sector sentiment adds to the concerns.',
      confidence_score: 72,
      target_price: 3750,
      stop_loss: 3900,
      timeframe: '1-2 weeks',
      action_recommendation: 'Consider booking partial profits. New positions should wait for confirmation below ₹3,800.',
      created_at: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: '3',
      stock_symbol: 'HDFCBANK',
      insight_type: 'bullish',
      title: 'Banking Sector Leader Shows Strength',
      content: 'HDFCBANK continues to outperform the banking sector with strong fundamentals. The stock has successfully held above key support levels and is showing signs of resuming its uptrend. Credit growth remains robust.',
      confidence_score: 81,
      target_price: 1750,
      stop_loss: 1640,
      timeframe: '4-6 weeks',
      action_recommendation: 'Accumulate on dips. This is a quality pick for portfolio allocation.',
      created_at: new Date(Date.now() - 7200000).toISOString()
    }
  ];

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // In production, this would be an actual API call
      // const response = await fetch('/api/insights', {
      //   headers: { Authorization: `Bearer ${token}` }
      // });
      // const data = await response.json();
      
      setInsights(mockInsights);
    } catch (err) {
      setError('Failed to fetch AI insights. Please try again.');
      console.error('Fetch insights error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchInsights();
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  const getInsightTypeIcon = (type: string) => {
    switch (type) {
      case 'bullish':
        return <TrendingUp className="h-5 w-5 text-green-600" />;
      case 'bearish':
        return <TrendingUp className="h-5 w-5 text-red-600 rotate-180" />;
      default:
        return <Target className="h-5 w-5 text-yellow-600" />;
    }
  };

  const getInsightTypeColor = (type: string) => {
    switch (type) {
      case 'bullish':
        return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 border-green-200 dark:border-green-700';
      case 'bearish':
        return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 border-red-200 dark:border-red-700';
      default:
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 border-yellow-200 dark:border-yellow-700';
    }
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 p-3 rounded-lg mr-3">
              <Brain className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                BULLZYE AI Insights
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                🎯 Bulls Eye Your Profits with AI-powered analysis
              </p>
            </div>
          </div>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center px-4 py-2 text-sm bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-lg transition-all disabled:opacity-50 shadow-lg"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Analyzing...' : 'Refresh AI'}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {error && (
          <div className="flex items-center p-4 mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <AlertTriangle className="h-5 w-5 text-red-600 mr-3" />
            <span className="text-red-700 dark:text-red-300">{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600 dark:text-gray-400">
                🤖 BULLZYE AI is analyzing market patterns...
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                Processing thousands of data points to Bulls Eye the best opportunities
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {insights.map((insight) => (
              <div
                key={insight.id}
                className={`border-2 rounded-xl p-5 transition-all hover:shadow-lg ${getInsightTypeColor(insight.insight_type)}`}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-full bg-white/80 dark:bg-gray-800/80">
                      {getInsightTypeIcon(insight.insight_type)}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">
                        {insight.title}
                      </h3>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="font-semibold text-blue-600 dark:text-blue-400">
                          {insight.stock_symbol}
                        </span>
                        <span className="text-sm opacity-75">•</span>
                        <span className={`text-sm font-medium ${getConfidenceColor(insight.confidence_score)}`}>
                          {insight.confidence_score}% confidence
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center text-sm opacity-75 mb-1">
                      <Clock className="h-3 w-3 mr-1" />
                      {formatTime(insight.created_at)}
                    </div>
                    <div className="text-xs opacity-60">
                      {insight.timeframe}
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="mb-4">
                  <p className="text-sm leading-relaxed opacity-90">
                    {insight.content}
                  </p>
                </div>

                {/* Price Targets */}
                {(insight.target_price || insight.stop_loss) && (
                  <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-white/60 dark:bg-gray-800/60 rounded-lg">
                    {insight.target_price && (
                      <div className="text-center">
                        <p className="text-xs font-medium opacity-75">TARGET</p>
                        <p className="text-lg font-bold text-green-600 dark:text-green-400">
                          ₹{insight.target_price.toLocaleString()}
                        </p>
                      </div>
                    )}
                    {insight.stop_loss && (
                      <div className="text-center">
                        <p className="text-xs font-medium opacity-75">STOP LOSS</p>
                        <p className="text-lg font-bold text-red-600 dark:text-red-400">
                          ₹{insight.stop_loss.toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Action Recommendation */}
                <div className="bg-white/80 dark:bg-gray-800/80 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <Lightbulb className="h-4 w-4 mt-0.5 text-yellow-600" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide opacity-75 mb-1">
                        AI Recommendation
                      </p>
                      <p className="text-sm font-medium">
                        {insight.action_recommendation}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Performance Summary */}
            <div className="mt-8 p-6 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl border border-purple-200 dark:border-purple-700">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-purple-600 rounded-lg">
                  <Zap className="h-5 w-5 text-white" />
                </div>
                <h3 className="text-lg font-bold text-purple-900 dark:text-purple-200">
                  BULLZYE AI Performance
                </h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">89%</p>
                  <p className="text-xs text-purple-700 dark:text-purple-300">Accuracy Rate</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">156</p>
                  <p className="text-xs text-purple-700 dark:text-purple-300">Insights Generated</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">+15.7%</p>
                  <p className="text-xs text-purple-700 dark:text-purple-300">Avg. Returns</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">24/7</p>
                  <p className="text-xs text-purple-700 dark:text-purple-300">Market Watch</p>
                </div>
              </div>
              <div className="mt-4 text-center">
                <p className="text-xs text-purple-600 dark:text-purple-400">
                  🎯 Bulls Eye Your Profits with AI that never sleeps!
                </p>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                <div className="text-xs text-yellow-800 dark:text-yellow-200">
                  <p className="font-semibold mb-1">Important Disclaimer:</p>
                  <p>
                    BULLZYE AI insights are for educational and informational purposes only. 
                    Always conduct your own research and consider consulting with financial advisors 
                    before making investment decisions. Past performance doesn't guarantee future results.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIInsights;