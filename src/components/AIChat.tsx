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
  ThumbsDown
} from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

const initialMessages: Message[] = [
  {
    id: '1',
    type: 'ai',
    content: "Hello! I'm your AI trading assistant. I can help you with market analysis, trading strategies, stock research, and answer any questions about the Indian stock market. What would you like to know today?",
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    suggestions: [
      "Analyze RELIANCE stock",
      "What's the market sentiment today?",
      "Show me sector performance",
      "Suggest some stocks for long term"
    ]
  }
];

const quickActions = [
  { icon: TrendingUp, label: "Market Analysis", query: "Give me today's market analysis" },
  { icon: Lightbulb, label: "Stock Suggestions", query: "Suggest some good stocks to buy" },
  { icon: MessageSquare, label: "Portfolio Review", query: "Review my current portfolio" },
  { icon: Clock, label: "Trading Plan", query: "Help me create a trading plan" }
];

export default function AIChat() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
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

    // Simulate AI response
    setTimeout(() => {
      const aiResponse = generateAIResponse(messageText);
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1500 + Math.random() * 1000);
  };

  const generateAIResponse = (userMessage: string): Message => {
    const lowerMessage = userMessage.toLowerCase();
    
    let response = "";
    let suggestions: string[] = [];

    if (lowerMessage.includes('reliance')) {
      response = "**RELIANCE Analysis:**\n\n📈 **Current Price:** ₹2,456.75 (+1.0%)\n\n**Technical Analysis:**\n- Strong breakout above ₹2,400 resistance\n- RSI at 65 (healthy momentum)\n- Volume above 20-day average\n\n**Fundamental Highlights:**\n- Strong Q3 results with 12% revenue growth\n- Retail segment showing robust expansion\n- Oil & Gas margins improving\n\n**AI Recommendation:** 🟢 **BUY**\n- Target: ₹2,650\n- Stop Loss: ₹2,380\n- Time Horizon: 3-6 months";
      suggestions = ["Check TCS analysis", "Compare with other oil stocks", "Show sector performance"];
    } else if (lowerMessage.includes('market') && lowerMessage.includes('sentiment')) {
      response = "**Today's Market Sentiment Analysis:**\n\n📊 **Overall Sentiment:** 🟢 **BULLISH** (Score: 7.2/10)\n\n**Key Indicators:**\n- NIFTY 50: Strong above 19,800 support\n- Advance-Decline Ratio: 3:1 (Positive)\n- FII Activity: Net buying of ₹1,250 Cr\n- VIX: 12.8 (Low volatility)\n\n**Sector Performance:**\n🟢 IT: +1.8%\n🟢 Banking: +1.2%\n🔴 FMCG: -0.5%\n\n**AI Insight:** Market showing healthy consolidation with selective buying. Good environment for stock picking.";
      suggestions = ["Show top gainers", "Sector rotation analysis", "FII/DII data"];
    } else if (lowerMessage.includes('stock') && (lowerMessage.includes('suggest') || lowerMessage.includes('recommend'))) {
      response = "**AI Stock Recommendations for Long Term:**\n\n**🏆 Top Picks:**\n\n1. **HDFC Bank** (₹1,678)\n   - Reason: Strong fundamentals, market leader\n   - Target: ₹1,850 | Risk: Low\n\n2. **Infosys** (₹1,456)\n   - Reason: Digital transformation leader\n   - Target: ₹1,650 | Risk: Medium\n\n3. **Asian Paints** (₹3,245)\n   - Reason: Consistent growth, brand moat\n   - Target: ₹3,600 | Risk: Low\n\n**Investment Strategy:**\n- Allocate 60% large cap, 30% mid cap, 10% small cap\n- SIP approach recommended\n- Review quarterly";
      suggestions = ["Analyze HDFC Bank", "Mid-cap recommendations", "SIP calculator"];
    } else if (lowerMessage.includes('portfolio')) {
      response = "**Portfolio Review & Analysis:**\n\n**Current Holdings Analysis:**\n✅ **Strengths:**\n- Well diversified across sectors\n- Good mix of growth & value stocks\n- Strong fundamentally sound companies\n\n⚠️ **Areas for Improvement:**\n- Consider reducing concentration in banking (>55%)\n- Add defensive stocks (FMCG/Pharma)\n- Include mid-cap exposure for growth\n\n**AI Recommendations:**\n1. Book partial profits in HDFC Bank\n2. Add Hindustan Unilever for defense\n3. Consider L&T for infrastructure play\n\n**Risk Score:** 6/10 (Moderate)";
      suggestions = ["Rebalancing strategy", "Risk analysis", "Tax optimization"];
    } else {
      response = "I understand you're asking about trading and investments. Let me help you with that!\n\nAs your AI trading assistant, I can provide:\n\n📊 **Market Analysis** - Real-time insights on stocks and indices\n📈 **Technical Analysis** - Chart patterns, indicators, and signals\n💡 **Stock Recommendations** - Based on fundamental and technical analysis\n⚖️ **Risk Management** - Portfolio optimization and risk assessment\n📰 **News Impact** - How market news affects your holdings\n\nCould you please be more specific about what you'd like to know? For example:\n- Which stock should I analyze?\n- What's your investment timeframe?\n- Are you looking for specific sectors?";
      suggestions = ["Analyze a specific stock", "Market outlook", "Investment strategy", "Risk management tips"];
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
    if (e.key === 'Enter') {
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
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-lg">
              <Bot className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                AI Trading Assistant
              </h1>
              <p className="text-sm text-green-600 dark:text-green-400">
                Online • Powered by Claude AI
              </p>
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
                  className="flex items-center px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm"
                >
                  <Icon className="h-4 w-4 mr-2 text-blue-600" />
                  {action.label}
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
                <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-full flex-shrink-0">
                  <Bot className="h-5 w-5 text-blue-600" />
                </div>
              )}
              <div className={`flex flex-col max-w-3xl ${message.type === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`rounded-2xl px-4 py-3 ${
                    message.type === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                  }`}
                >
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    {message.content}
                  </div>
                  {message.type === 'ai' && (
                    <div className="flex items-center space-x-2 mt-2 pt-2 border-t border-gray-200 dark:border-gray-600">
                      <button
                        onClick={() => copyMessage(message.content)}
                        className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 flex items-center"
                      >
                        <Copy className="h-3 w-3 mr-1" />
                        Copy
                      </button>
                      <button className="text-xs text-gray-500 hover:text-green-600 dark:text-gray-400 dark:hover:text-green-400 flex items-center">
                        <ThumbsUp className="h-3 w-3 mr-1" />
                        Helpful
                      </button>
                      <button className="text-xs text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 flex items-center">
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
                </div>
                {message.suggestions && message.suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {message.suggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => handleSend(suggestion)}
                        className="text-xs px-3 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {message.type === 'user' && (
                <div className="bg-blue-600 p-2 rounded-full flex-shrink-0">
                  <User className="h-5 w-5 text-white" />
                </div>
              )}
            </div>
          ))}
          
          {isTyping && (
            <div className="flex items-start space-x-3">
              <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-full">
                <Bot className="h-5 w-5 text-blue-600" />
              </div>
              <div className="bg-gray-100 dark:bg-gray-700 rounded-2xl px-4 py-3">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me about stocks, market analysis, or trading strategies..."
              className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isTyping}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
            AI responses are for informational purposes only. Please do your own research before making investment decisions.
          </p>
        </div>
      </div>
    </div>
  );
}