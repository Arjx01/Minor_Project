import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Bot, 
  User, 
  TrendingUp, 
  MessageSquare, 
  Lightbulb,
  Clock,
  Copy,
  ThumbsUp,
  ThumbsDown,
  Zap,
  AlertCircle
} from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  suggestions?: string[];
  isLoading?: boolean;
}

const initialMessages: Message[] = [
  {
    id: '1',
    type: 'ai',
    content: "🎯 Welcome to BULLZYE AI! I'm your intelligent trading assistant specializing in Indian stock markets. \n\nI can help you with:\n• Stock analysis and recommendations\n• Market insights and trends\n• Trading strategies and risk management\n• Portfolio optimization\n• Real-time market updates\n\nWhat would you like to Bulls Eye today?",
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    suggestions: [
      "Analyze RELIANCE stock performance",
      "What's the market sentiment today?",
      "Best stocks for long-term investment",
      "Show me IT sector analysis"
    ]
  }
];

const quickActions = [
  { icon: TrendingUp, label: "Market Analysis", query: "Give me today's comprehensive market analysis with key insights" },
  { icon: Lightbulb, label: "Stock Picks", query: "What are your top 5 stock recommendations for this week?" },
  { icon: MessageSquare, label: "Portfolio Review", query: "Help me review and optimize my current portfolio" },
  { icon: Clock, label: "Trading Plan", query: "Create a daily trading plan for tomorrow's session" }
];

const AIChat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (message?: string) => {
    const messageText = message || input.trim();
    if (!messageText) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: messageText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newMessage]);
    setInput('');
    setIsTyping(true);
    setError(null);

    try {
      // Simulate AI response (replace with actual API call)
      const aiResponse = await generateAIResponse(messageText);
      
      setTimeout(() => {
        setMessages(prev => [...prev, aiResponse]);
        setIsTyping(false);
      }, 1500 + Math.random() * 1000);

    } catch (err) {
      setError('Failed to get AI response. Please try again.');
      setIsTyping(false);
      console.error('AI chat error:', err);
    }
  };

  const generateAIResponse = async (userMessage: string): Promise<Message> => {
    const lowerMessage = userMessage.toLowerCase();
    
    let response = "";
    let suggestions: string[] = [];

    // Smart response generation based on user query
    if (lowerMessage.includes('reliance')) {
      response = `**🎯 RELIANCE Analysis (BULLZYE AI)**

**Current Status:**
📈 Price: ₹2,456.75 (+1.0%)
🎯 AI Signal: **STRONG BUY**
📊 Confidence: 89%

**Technical Analysis:**
• Breakout above ₹2,400 resistance confirmed
• RSI at healthy 65 (momentum strong but not overbought)
• Volume 25% above 20-day average - strong participation
• Moving averages showing bullish crossover

**Fundamental Highlights:**
• Q3 results showed 12% revenue growth
• Retail segment expansion accelerating
• Oil & Gas margins improving with crude stability
• Strong cash flows supporting capex plans

**AI Recommendation:** 🟢
• **Entry Zone:** ₹2,420-2,450 on any dip
• **Target 1:** ₹2,650 (8% upside)
• **Target 2:** ₹2,800 (14% upside)
• **Stop Loss:** ₹2,380 (3% risk)
• **Time Horizon:** 6-8 weeks

**Risk Factors:**
⚠️ Global energy price volatility
⚠️ Overall market correction risk
⚠️ Regulatory changes in retail segment

Bulls Eye Score: 🎯🎯🎯🎯🎯 (5/5)

*Disclaimer: AI analysis for educational purposes. Do your own research.*`;

      suggestions = ["Compare RELIANCE with ONGC", "Analyze energy sector trends", "Show portfolio allocation strategy"];

    } else if (lowerMessage.includes('market') && lowerMessage.includes('sentiment')) {
      response = `**📊 Today's Market Sentiment Analysis (BULLZYE AI)**

**Overall Market Health:** 🟢 **BULLISH** (7.2/10)

**Key Indices Performance:**
• NIFTY 50: 19,847 (+0.85%) - Above key 19,800 support
• SENSEX: 66,707 (+0.92%) - Strong momentum
• VIX: 12.8 - Low volatility indicates stability

**Sectoral Rotation:**
🟢 **Outperformers:**
• IT (+1.8%) - Strong export demand
• Banking (+1.2%) - NIM expansion hopes
• Energy (+1.0%) - Crude price stability

🔴 **Underperformers:**
• FMCG (-0.5%) - Rural demand concerns
• Pharma (-0.3%) - Regulatory pressures
• Real Estate (-0.2%) - Profit booking

**FII/DII Activity:**
• FII: Net buying ₹1,250 Cr (Positive!)
• DII: Net buying ₹890 Cr
• Retail sentiment: 68% bullish

**Technical Outlook:**
• Advance-Decline Ratio: 3:1 (Healthy)
• 52-week high stocks: 67 (Good breadth)
• Support: NIFTY 19,700 | Resistance: 20,000

**AI Prediction:** 
Market likely to continue selective rally. Focus on quality stocks in IT, Banking, and Energy sectors.

**Tomorrow's Strategy:**
🎯 Watch for breakout above 19,900 on NIFTY
📊 Stock-specific opportunities in beaten-down quality names`;

      suggestions = ["Show sector rotation strategy", "Best stocks for momentum trading", "Risk management tips"];

    } else if (lowerMessage.includes('stock') && (lowerMessage.includes('pick') || lowerMessage.includes('recommend'))) {
      response = `**🏆 BULLZYE AI Stock Recommendations**

**🎯 TOP 5 BULLS EYE PICKS:**

**1. HDFC Bank (₹1,678) - STRONG BUY 🟢**
• Why: Banking sector leader, strong NIM expansion
• Target: ₹1,850 | Stop: ₹1,620 | Horizon: 3 months
• Risk: Low | Allocation: 20%

**2. Infosys (₹1,456) - BUY 🟢**
• Why: Digital transformation leader, strong order book
• Target: ₹1,650 | Stop: ₹1,380 | Horizon: 2 months
• Risk: Medium | Allocation: 15%

**3. Asian Paints (₹3,245) - BUY 🟢**
• Why: Consistent growth, strong brand moat, rural recovery
• Target: ₹3,600 | Stop: ₹3,100 | Horizon: 4 months
• Risk: Low | Allocation: 15%

**4. L&T (₹2,890) - ACCUMULATE 🟡**
• Why: Infrastructure capex cycle, order book visibility  
• Target: ₹3,200 | Stop: ₹2,750 | Horizon: 6 months
• Risk: Medium | Allocation: 12%

**5. Bajaj Finance (₹6,890) - BUY 🟢**
• Why: Credit growth momentum, improving asset quality
• Target: ₹7,500 | Stop: ₹6,500 | Horizon: 3 months
• Risk: Medium-High | Allocation: 10%

**Portfolio Strategy:**
📊 Large Cap: 60% | Mid Cap: 30% | Small Cap: 10%
🎯 Sector Mix: Banking 35%, IT 25%, Consumer 20%, Infra 20%
⏰ Investment Horizon: 6-12 months for optimal returns

**Monthly SIP Recommendations:**
₹10K: HDFC Bank + Infosys + Asian Paints
₹25K: Above + L&T + Bajaj Finance
₹50K: Above + Add TCS, Reliance, ITC

**Risk Management:**
• Never invest more than 20% in single stock
• Set stop losses religiously  
• Review portfolio monthly
• Rebalance quarterly`;

      suggestions = ["Mid-cap stock recommendations", "SIP vs lump sum strategy", "Sector allocation advice"];

    } else if (lowerMessage.includes('portfolio')) {
      response = `**📈 Portfolio Optimization Analysis (BULLZYE AI)**

**Current Portfolio Health Check:**

**✅ Strengths Identified:**
• Good diversification across sectors
• Strong fundamental stocks in portfolio
• Balanced risk-reward profile
• Quality large-cap exposure

**⚠️ Areas for Improvement:**
• Over-concentration in banking sector (>35%)
• Missing defensive FMCG exposure
• Limited mid-cap allocation for growth
• No international diversification

**🎯 BULLZYE Optimization Strategy:**

**Rebalancing Recommendations:**
1. **Reduce Banking exposure** from 35% to 25%
   - Book partial profits in HDFC Bank, ICICI Bank
   
2. **Add Defensive Plays** (15% allocation)
   - HUL: ₹2,567 (FMCG leader)
   - Sun Pharma: ₹1,234 (Pharma stability)
   
3. **Increase Mid-Cap Exposure** (20% allocation)
   - Persistent Systems: IT services growth
   - Polycab India: Electrical equipment play
   
4. **International Exposure** (10% allocation)
   - Motilal Nasdaq 100 ETF
   - Nippon India US Equity Fund

**Risk Metrics:**
• Current Portfolio Beta: 1.12 (Reduce to 1.05)
• Sharpe Ratio: 1.23 (Target: 1.35)
• Maximum Drawdown: 18% (Target: <15%)

**Action Plan:**
📅 Month 1: Rebalance sector allocation
📅 Month 2: Add defensive positions  
📅 Month 3: Introduce mid-cap exposure
📅 Quarterly: Review and rebalance

**Expected Outcome:**
🎯 15-18% annual returns with lower volatility
📊 Better risk-adjusted performance
🛡️ Enhanced downside protection`;

      suggestions = ["Tax-efficient rebalancing", "SIP optimization strategy", "Risk assessment tools"];

    } else {
      // Default intelligent response
      response = `🤖 **BULLZYE AI Assistant Ready!**

I understand you're looking for trading and investment guidance. As your AI-powered assistant specializing in Indian markets, I can help you with:

🎯 **What I Excel At:**
• **Stock Analysis**: Deep dive into any NSE/BSE stock
• **Market Insights**: Real-time sentiment and trend analysis  
• **Portfolio Review**: Optimization and risk assessment
• **Trading Strategies**: Intraday, swing, and investment approaches
• **Risk Management**: Stop losses, position sizing, diversification

💡 **How to Get Better Responses:**
• Ask specific questions: "Analyze TCS stock"
• Mention your goals: "Stocks for long-term wealth"
• Share context: "Portfolio review for ₹5L investment"
• Specify timeframe: "Trading ideas for next week"

🚀 **Popular Queries to Try:**
• "Best banking stocks to buy now"
• "Technical analysis of Nifty 50"
• "How to build a ₹1 lakh portfolio"
• "Intraday trading strategy for tomorrow"

**What specific area would you like me to Bulls Eye for you?** 📈`;

      suggestions = ["Analyze a specific stock", "Market outlook for next week", "Build investment strategy", "Risk management tips"];
    }

    return {
      id: Date.now().toString(),
      type: 'ai',
      content: response,
      timestamp: new Date(),
      suggestions
    };
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
    // You could add a toast notification here
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col h-[calc(100vh-12rem)]">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-3 rounded-lg shadow-lg">
              <Bot className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                BULLZYE AI Assistant
              </h1>
              <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                🟢 Online • Bulls Eye Your Profits with AI Intelligence
              </p>
            </div>
            <div className="ml-auto hidden sm:block">
              <div className="text-right text-xs text-gray-500 dark:text-gray-400">
                <p>Powered by Claude AI</p>
                <p>89% Accuracy Rate</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
          <div className="flex flex-wrap gap-2">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <button
                  key={index}
                  onClick={() => handleSend(action.query)}
                  className="flex items-center px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-300 dark:hover:border-blue-600 transition-all text-sm group"
                  disabled={isTyping}
                >
                  <Icon className="h-4 w-4 mr-2 text-blue-600 group-hover:text-blue-700" />
                  <span className="text-gray-700 dark:text-gray-300 group-hover:text-blue-700 dark:group-hover:text-blue-300">
                    {action.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex items-start space-x-3 ${
                message.type === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {message.type === 'ai' && (
                <div className="bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 p-2 rounded-full flex-shrink-0 border-2 border-blue-200 dark:border-blue-700">
                  <Bot className="h-5 w-5 text-blue-600" />
                </div>
              )}
              <div className={`flex flex-col max-w-3xl ${message.type === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`rounded-2xl px-4 py-3 shadow-sm ${
                    message.type === 'user'
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600'
                  }`}
                >
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    {message.content}
                  </div>
                  {message.type === 'ai' && (
                    <div className="flex items-center space-x-3 mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                      <button
                        onClick={() => copyMessage(message.content)}
                        className="text-xs text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 flex items-center transition-colors"
                      >
                        <Copy className="h-3 w-3 mr-1" />
                        Copy
                      </button>
                      <button className="text-xs text-gray-500 hover:text-green-600 dark:text-gray-400 dark:hover:text-green-400 flex items-center transition-colors">
                        <ThumbsUp className="h-3 w-3 mr-1" />
                        Helpful
                      </button>
                      <button className="text-xs text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 flex items-center transition-colors">
                        <ThumbsDown className="h-3 w-3 mr-1" />
                        Not helpful
                      </button>
                    </div>
                  )}
                </div>
                <div className="flex items-center mt-1 space-x-2">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {message.type === 'ai' && (
                    <span className="text-xs px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full">
                      AI
                    </span>
                  )}
                </div>
                {message.suggestions && message.suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3 max-w-md">
                    {message.suggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => handleSend(suggestion)}
                        disabled={isTyping}
                        className="text-xs px-3 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors disabled:opacity-50 border border-blue-200 dark:border-blue-700"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {message.type === 'user' && (
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-full flex-shrink-0 border-2 border-blue-300">
                  <User className="h-5 w-5 text-white" />
                </div>
              )}
            </div>
          ))}
          
          {isTyping && (
            <div className="flex items-start space-x-3">
              <div className="bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 p-2 rounded-full border-2 border-blue-200 dark:border-blue-700">
                <Bot className="h-5 w-5 text-blue-600" />
              </div>
              <div className="bg-gray-100 dark:bg-gray-700 rounded-2xl px-4 py-3 border border-gray-200 dark:border-gray-600">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">
                    BULLZYE AI is analyzing...
                  </span>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <AlertCircle className="h-5 w-5 text-red-600 mr-3" />
              <span className="text-red-700 dark:text-red-300">{error}</span>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
          <div className="flex items-end space-x-3">
            <div className="flex-1">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask BULLZYE AI anything about Indian stock markets, trading strategies, or investment advice..."
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all"
                disabled={isTyping}
                rows={Math.min(3, Math.max(1, input.split('\n').length))}
              />
            </div>
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl flex items-center"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
          <div className="flex items-center justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
            <p>
              💡 Try: "Analyze RELIANCE", "Best stocks for SIP", "Market outlook tomorrow"
            </p>
            <p>
              Press Enter to send • Shift+Enter for new line
            </p>
          </div>
          <div className="mt-2 text-xs text-center text-gray-500 dark:text-gray-400 bg-yellow-50 dark:bg-yellow-900/20 p-2 rounded border">
            ⚠️ <strong>Disclaimer:</strong> BULLZYE AI provides educational insights only. Always conduct your own research and consult with financial advisors before making investment decisions.
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChat;