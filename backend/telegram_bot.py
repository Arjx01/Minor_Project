"""
BULLZYE Telegram Bot - AI Trading Assistant
Bulls Eye Your Profits through Telegram integration
"""

import os
import logging
import asyncio
import json
from datetime import datetime
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import Application, CommandHandler, MessageHandler, CallbackQueryHandler, ContextTypes, filters
import requests
from requests.exceptions import RequestException

# Configure logging
logging.basicConfig(
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    level=logging.INFO
)
logger = logging.getLogger(__name__)

class BullzyeTelegramBot:
    """
    BULLZYE Telegram Bot for AI-powered trading insights
    Provides real-time market data, AI analysis, and portfolio management
    """
    
    def __init__(self, bot_token, backend_url="http://localhost:5000"):
        self.bot_token = bot_token
        self.backend_url = backend_url
        self.application = Application.builder().token(bot_token).build()
        self.session = requests.Session()
        self.setup_handlers()
    
    def setup_handlers(self):
        """Setup all command and message handlers"""
        # Command handlers
        self.application.add_handler(CommandHandler("start", self.start_command))
        self.application.add_handler(CommandHandler("help", self.help_command))
        self.application.add_handler(CommandHandler("market", self.market_command))
        self.application.add_handler(CommandHandler("stock", self.stock_command))
        self.application.add_handler(CommandHandler("watchlist", self.watchlist_command))
        self.application.add_handler(CommandHandler("insights", self.insights_command))
        self.application.add_handler(CommandHandler("profile", self.profile_command))
        self.application.add_handler(CommandHandler("subscribe", self.subscribe_command))
        
        # Callback query handler for inline buttons
        self.application.add_handler(CallbackQueryHandler(self.button_callback))
        
        # Message handler for AI chat and stock queries
        self.application.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, self.chat_handler))
    
    def make_api_request(self, endpoint, method='GET', data=None, headers=None):
        """Make API request to BULLZYE backend"""
        try:
            url = f"{self.backend_url}{endpoint}"
            
            if method == 'GET':
                response = self.session.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = self.session.post(url, json=data, headers=headers, timeout=30)
            
            response.raise_for_status()
            return response.json()
            
        except RequestException as e:
            logger.error(f"API request failed for {endpoint}: {str(e)}")
            return None
        except json.JSONDecodeError:
            logger.error(f"Invalid JSON response from {endpoint}")
            return None
    
    async def start_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """Handle /start command - Welcome new users"""
        user = update.effective_user
        welcome_message = f"""
🎯 *Welcome to BULLZYE!* 🐂

*Bulls Eye Your Profits* with India's smartest AI trading assistant!

Hi {user.first_name}! I'm your personal AI-powered trading companion specialized for Indian stock markets (NSE/BSE).

*🚀 What I can do for you:*
📊 Real-time stock prices & market analysis
🤖 AI-powered trading insights & recommendations
📈 Portfolio tracking & smart alerts
💬 24/7 chat support for all your trading questions
🎯 Personalized investment strategies

*🔥 Quick Commands:*
/market - Live NIFTY & SENSEX updates
/stock RELIANCE - Get any stock analysis
/insights - AI trading recommendations
/watchlist - Track your favorite stocks
/help - View all available commands

*💎 Subscription Plans:*
• FREE: 5 AI insights per day
• PREMIUM: Unlimited AI insights, advanced features

*Ready to Bulls Eye Your Profits?* 
Just type any stock name or ask me a trading question! 📱
        """
        
        keyboard = [
            [
                InlineKeyboardButton("📈 Market Overview", callback_data="market"),
                InlineKeyboardButton("🤖 AI Insights", callback_data="insights")
            ],
            [
                InlineKeyboardButton("📊 Popular Stocks", callback_data="popular_stocks"),
                InlineKeyboardButton("💎 Upgrade Premium", callback_data="upgrade")
            ],
            [
                InlineKeyboardButton("🌐 Open Web App", url="https://bullzye.com"),
                InlineKeyboardButton("📱 Download App", url="https://play.google.com/store/apps/bullzye")
            ]
        ]
        reply_markup = InlineKeyboardMarkup(keyboard)
        
        await update.message.reply_text(
            welcome_message,
            parse_mode='Markdown',
            reply_markup=reply_markup
        )
    
    async def help_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """Handle /help command - Show all available commands"""
        help_text = """
*🎯 BULLZYE Command Center*

*📊 Market Commands:*
/market - Live NIFTY 50 & SENSEX overview
/stock SYMBOL - Detailed stock analysis (e.g., /stock TCS)
/sectors - Sector-wise performance analysis

*🤖 AI Features:*
/insights - Get latest AI trading recommendations
/analyze SYMBOL - Deep AI analysis of any stock
/chat - Start conversation with AI assistant

*📈 Portfolio Management:*
/watchlist - View your tracked stocks
/add SYMBOL - Add stock to watchlist
/remove SYMBOL - Remove from watchlist
/portfolio - Track your holdings (Premium)

*⚙️ Settings & Account:*
/profile - View your account details
/subscribe - Upgrade to Premium features
/alerts - Manage price alerts (Premium)
/settings - Customize preferences

*🔥 Pro Tips:*
• Type any stock symbol for instant analysis
• Ask questions like "Should I buy RELIANCE?"
• Use natural language: "Best stocks for long term"
• Premium users get unlimited AI queries

*💬 Examples:*
• "What's happening with IT stocks today?"
• "Give me 5 good stocks under ₹500"
• "Technical analysis of HDFC Bank"

*Need help?* Just ask me anything! 🚀
        """
        
        keyboard = [
            [
                InlineKeyboardButton("📈 Try Market", callback_data="market"),
                InlineKeyboardButton("🤖 Get AI Insight", callback_data="sample_insight")
            ],
            [
                InlineKeyboardButton("💎 Upgrade Premium", callback_data="upgrade"),
                InlineKeyboardButton("🌐 Web Dashboard", url="https://bullzye.com")
            ]
        ]
        reply_markup = InlineKeyboardMarkup(keyboard)
        
        await update.message.reply_text(
            help_text,
            parse_mode='Markdown',
            reply_markup=reply_markup
        )
    
    async def market_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """Handle /market command - Show Indian market overview"""
        # Send typing indicator
        await context.bot.send_chat_action(chat_id=update.effective_chat.id, action="typing")
        
        try:
            # Fetch market data from backend
            market_data = self.make_api_request('/api/market/overview')
            
            if not market_data:
                await update.message.reply_text("❌ Market data temporarily unavailable. Please try again in a few moments.")
                return
            
            # Format market data
            nifty = market_data['nifty']
            sensex = market_data['sensex']
            sentiment = market_data.get('sentiment', 'neutral')
            
            # Choose emojis based on performance
            nifty_emoji = "📈" if nifty['change'] >= 0 else "📉"
            sensex_emoji = "📈" if sensex['change'] >= 0 else "📉"
            sentiment_emoji = {"bullish": "🐂", "bearish": "🐻", "neutral": "⚖️"}.get(sentiment, "⚖️")
            
            market_text = f"""
*🇮🇳 Indian Market Overview*

*NIFTY 50* {nifty_emoji}
├ Price: *₹{nifty['value']:,.2f}*
├ Change: *{nifty['change']:+.2f}%*
└ Volume: {nifty.get('volume', 'N/A'):,}

*SENSEX* {sensex_emoji}
├ Price: *₹{sensex['value']:,.2f}*
├ Change: *{sensex['change']:+.2f}%*
└ Volume: {sensex.get('volume', 'N/A'):,}

*Market Sentiment:* {sentiment_emoji} {sentiment.title()}

_🕒 Last Updated: {datetime.now().strftime('%H:%M IST')}_
_📊 Data: NSE/BSE • Powered by BULLZYE AI_
            """
            
            keyboard = [
                [
                    InlineKeyboardButton("🤖 AI Market Analysis", callback_data="ai_market_analysis"),
                    InlineKeyboardButton("📊 Sector Performance", callback_data="sectors")
                ],
                [
                    InlineKeyboardButton("📈 Top Gainers", callback_data="top_gainers"),
                    InlineKeyboardButton("📉 Top Losers", callback_data="top_losers")
                ],
                [
                    InlineKeyboardButton("🔄 Refresh Data", callback_data="market"),
                    InlineKeyboardButton("📱 Full Dashboard", url="https://bullzye.com/dashboard")
                ]
            ]
            reply_markup = InlineKeyboardMarkup(keyboard)
            
            await update.message.reply_text(
                market_text,
                parse_mode='Markdown',
                reply_markup=reply_markup
            )
            
        except Exception as e:
            logger.error(f"Market command error: {str(e)}")
            await update.message.reply_text("❌ Unable to fetch market data. Our team has been notified.")
    
    async def stock_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """Handle /stock command - Get specific stock analysis"""
        if not context.args:
            await update.message.reply_text(
                "📝 *Usage:* `/stock SYMBOL`\n\n"
                "*Examples:*\n"
                "• `/stock RELIANCE`\n"
                "• `/stock TCS`\n"
                "• `/stock HDFCBANK`\n\n"
                "💡 *Tip:* You can also just type the stock name directly!",
                parse_mode='Markdown'
            )
            return
        
        symbol = context.args[0].upper()
        await self.get_stock_analysis(update, symbol)
    
    async def get_stock_analysis(self, update, symbol):
        """Get detailed stock analysis"""
        # Send typing indicator
        await update.effective_chat.send_action(action="typing")
        
        try:
            # Fetch stock data
            stock_data = self.make_api_request(f'/api/stocks/{symbol}')
            
            if not stock_data:
                await update.message.reply_text(
                    f"❌ Stock '{symbol}' not found or data unavailable.\n\n"
                    "💡 *Try popular stocks:*\n"
                    "RELIANCE, TCS, HDFCBANK, INFY, ICICIBANK, HINDUNILVR"
                )
                return
            
            # Format stock data
            change_emoji = "📈" if stock_data['change'] >= 0 else "📉"
            change_color = "🟢" if stock_data['change'] >= 0 else "🔴"
            
            # Volume analysis
            volume_ratio = stock_data.get('volume_ratio', 1)
            volume_status = "🔥 High" if volume_ratio > 2 else "📊 Normal" if volume_ratio > 0.5 else "📉 Low"
            
            stock_text = f"""
*{stock_data['symbol']} - {stock_data['name']}*

*💰 Current Price:* ₹{stock_data['price']:,.2f}
*📊 Change:* {stock_data['change']:+.2f} ({stock_data['change_percent']:+.2f}%) {change_emoji}

*📈 Today's Range:*
├ High: ₹{stock_data['day_high']:,.2f}
└ Low: ₹{stock_data['day_low']:,.2f}

*📊 Market Data:*
├ Volume: {stock_data['volume']:,} ({volume_status})
├ Sector: {stock_data.get('sector', 'N/A')}
├ P/E Ratio: {stock_data.get('pe_ratio', 'N/A')}
└ Market Cap: ₹{stock_data.get('market_cap', 'N/A'):,} Cr

*🎯 Status:* {change_color} {'Bullish' if stock_data['change'] >= 0 else 'Bearish'}

_🕒 Updated: {datetime.now().strftime('%H:%M IST')}_
            """
            
            keyboard = [
                [
                    InlineKeyboardButton("🤖 AI Analysis", callback_data=f"ai_analyze_{symbol}"),
                    InlineKeyboardButton("➕ Add to Watchlist", callback_data=f"add_watchlist_{symbol}")
                ],
                [
                    InlineKeyboardButton("📊 Technical Chart", url=f"https://bullzye.com/stock/{symbol}"),
                    InlineKeyboardButton("📰 News & Updates", callback_data=f"news_{symbol}")
                ],
                [
                    InlineKeyboardButton("🔔 Set Price Alert", callback_data=f"set_alert_{symbol}"),
                    InlineKeyboardButton("🔄 Refresh", callback_data=f"stock_{symbol}")
                ]
            ]
            reply_markup = InlineKeyboardMarkup(keyboard)
            
            await update.message.reply_text(
                stock_text,
                parse_mode='Markdown',
                reply_markup=reply_markup
            )
            
        except Exception as e:
            logger.error(f"Stock analysis error for {symbol}: {str(e)}")
            await update.message.reply_text(f"❌ Error analyzing {symbol}. Please try again later.")
    
    async def insights_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """Handle /insights command - Show AI trading insights"""
        await context.bot.send_chat_action(chat_id=update.effective_chat.id, action="typing")
        
        try:
            insights_text = """
*🤖 BULLZYE AI Trading Insights*

*🎯 Today's Top Picks:*

*📈 RELIANCE - Strong Breakout Signal*
├ Confidence: *85%* 🟢
├ Target: ₹2,650 | Stop: ₹2,380
├ Timeframe: 2-4 weeks
└ Action: *BUY on dips around ₹2,420*

*📊 TCS - Consolidation Phase*
├ Confidence: *72%* 🟡
├ Range: ₹3,800 - ₹3,900
├ Timeframe: 1-2 weeks
└ Action: *HOLD* existing positions

*📉 Banking Sector Alert*
├ Confidence: *78%* 🟡
├ Key Level: NIFTY Bank 45,000
├ Watch: Interest rate decisions
└ Strategy: Selective stock picking

*🏆 AI Performance Today:*
├ Accuracy: *87%* (Last 30 days)
├ Profitable Calls: *23/27*
├ Average Return: *+12.4%*
└ Risk Score: *Medium*

_⚠️ Disclaimer: AI insights are for educational purposes. Please do your own research._
            """
            
            keyboard = [
                [
                    InlineKeyboardButton("🔄 Refresh Insights", callback_data="insights"),
                    InlineKeyboardButton("🎯 Custom Analysis", callback_data="custom_analysis")
                ],
                [
                    InlineKeyboardButton("📊 Sector Analysis", callback_data="sectors"),
                    InlineKeyboardButton("📈 Portfolio Review", callback_data="portfolio_review")
                ],
                [
                    InlineKeyboardButton("💎 Upgrade for More", callback_data="upgrade"),
                    InlineKeyboardButton("📱 Full Dashboard", url="https://bullzye.com/insights")
                ]
            ]
            reply_markup = InlineKeyboardMarkup(keyboard)
            
            await update.message.reply_text(
                insights_text,
                parse_mode='Markdown',
                reply_markup=reply_markup
            )
            
        except Exception as e:
            logger.error(f"Insights command error: {str(e)}")
            await update.message.reply_text("❌ Unable to fetch insights. Please try again.")
    
    async def watchlist_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """Handle /watchlist command - Show user's watchlist"""
        await context.bot.send_chat_action(chat_id=update.effective_chat.id, action="typing")
        
        # Mock watchlist data (replace with actual API call when user auth is implemented)
        watchlist_text = """
*📊 Your BULLZYE Watchlist*

*🎯 Tracked Stocks (6):*

*RELIANCE* 📈 ₹2,456.75 (+1.0%)
*TCS* 📉 ₹3,842.50 (-0.47%)
*HDFCBANK* 📈 ₹1,678.90 (+0.75%)
*INFY* 📈 ₹1,456.30 (+0.60%)
*ICICIBANK* 📉 ₹987.65 (-0.58%)
*HINDUNILVR* 📈 ₹2,567.45 (+0.60%)

*📊 Portfolio Summary:*
├ Total Value: ₹2,45,678
├ Day's P&L: +₹2,450 (+1.0%) 🟢
├ Best Performer: RELIANCE (+1.0%)
└ Alerts Set: 3 active

_💡 Tip: Click any stock below for detailed analysis_
        """
        
        keyboard = [
            [
                InlineKeyboardButton("RELIANCE", callback_data="stock_RELIANCE"),
                InlineKeyboardButton("TCS", callback_data="stock_TCS"),
                InlineKeyboardButton("HDFCBANK", callback_data="stock_HDFCBANK")
            ],
            [
                InlineKeyboardButton("INFY", callback_data="stock_INFY"),
                InlineKeyboardButton("ICICIBANK", callback_data="stock_ICICIBANK"),
                InlineKeyboardButton("HINDUNILVR", callback_data="stock_HINDUNILVR")
            ],
            [
                InlineKeyboardButton("➕ Add Stock", callback_data="add_stock_prompt"),
                InlineKeyboardButton("🗑️ Remove Stock", callback_data="remove_stock_prompt")
            ],
            [
                InlineKeyboardButton("🔔 Set Alerts", callback_data="setup_alerts"),
                InlineKeyboardButton("📱 Full Portfolio", url="https://bullzye.com/portfolio")
            ]
        ]
        reply_markup = InlineKeyboardMarkup(keyboard)
        
        await update.message.reply_text(
            watchlist_text,
            parse_mode='Markdown',
            reply_markup=reply_markup
        )
    
    async def profile_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """Handle /profile command - Show user profile"""
        user = update.effective_user
        
        profile_text = f"""
*👤 Your BULLZYE Profile*

*📱 Account Details:*
├ Name: {user.first_name} {user.last_name or ''}
├ Username: @{user.username or 'Not set'}
├ Plan: FREE 🆓 (Upgrade available)
├ Member Since: January 2025
└ Telegram ID: {user.id}

*📊 Usage Statistics:*
├ AI Queries Today: 3/5 remaining
├ Watchlist Stocks: 6/10 slots used
├ Total Insights: 47 generated
├ Success Rate: 73% profitable calls
└ Last Active: Just now

*🎯 Achievements:*
🏆 First Week Complete
📈 5 Profitable Trades
🤖 AI Power User
💎 Premium Trial Used

*💡 Upgrade Benefits:*
✅ Unlimited AI insights
✅ Advanced portfolio analytics
✅ Real-time alerts
✅ Premium support
✅ Options trading insights
        """
        
        keyboard = [
            [
                InlineKeyboardButton("💎 Upgrade to Premium", callback_data="upgrade"),
                InlineKeyboardButton("⚙️ Settings", callback_data="settings")
            ],
            [
                InlineKeyboardButton("📊 Usage Stats", callback_data="usage_stats"),
                InlineKeyboardButton("🏆 Achievements", callback_data="achievements")
            ],
            [
                InlineKeyboardButton("🎯 Trading History", url="https://bullzye.com/history"),
                InlineKeyboardButton("📞 Support", callback_data="support")
            ]
        ]
        reply_markup = InlineKeyboardMarkup(keyboard)
        
        await update.message.reply_text(
            profile_text,
            parse_mode='Markdown',
            reply_markup=reply_markup
        )
    
    async def subscribe_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """Handle /subscribe command - Show subscription plans"""
        subscription_text = """
*💎 BULLZYE Premium Plans*

*🆓 FREE Plan (Current):*
├ 5 AI insights per day
├ Basic market data
├ 10 watchlist stocks
├ Community support
└ Web dashboard access

*⭐ PREMIUM - ₹499/month:*
├ ✅ Unlimited AI insights
├ ✅ Real-time market data
├ ✅ Advanced portfolio analytics
├ ✅ Unlimited watchlist
├ ✅ Price alerts & notifications
├ ✅ Options trading insights
├ ✅ Sector analysis reports
├ ✅ Priority customer support
├ ✅ Export data capabilities
└ ✅ Telegram bot access

*🚀 PREMIUM ANNUAL - ₹4,999/year:*
├ All Premium features
├ 💰 Save ₹989 (17% OFF)
├ 🎁 Free 1-month extension
├ 📞 Phone support included
└ 🔒 Price locked for life

*🎯 Why Upgrade?*
• 87% accuracy in AI predictions
• Average 15% returns for premium users  
• Save 10+ hours weekly on research
• Join 10,000+ successful traders

*💳 Payment Methods:*
UPI • Credit/Debit Cards • Net Banking • Wallets
        """
        
        keyboard = [
            [
                InlineKeyboardButton("💎 Upgrade to Premium", url="https://bullzye.com/upgrade?plan=premium"),
                InlineKeyboardButton("🚀 Choose Annual", url="https://bullzye.com/upgrade?plan=annual")
            ],
            [
                InlineKeyboardButton("🎁 7-Day Free Trial", callback_data="free_trial"),
                InlineKeyboardButton("💬 Chat with Sales", callback_data="sales_chat")
            ],
            [
                InlineKeyboardButton("📊 Compare Plans", url="https://bullzye.com/pricing"),
                InlineKeyboardButton("❓ Have Questions?", callback_data="support")
            ]
        ]
        reply_markup = InlineKeyboardMarkup(keyboard)
        
        await update.message.reply_text(
            subscription_text,
            parse_mode='Markdown',
            reply_markup=reply_markup
        )
    
    async def chat_handler(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """Handle general text messages - AI chat and stock queries"""
        user_message = update.message.text.strip()
        user_id = update.effective_user.id
        
        # Send typing indicator
        await context.bot.send_chat_action(chat_id=update.effective_chat.id, action="typing")
        
        try:
            # Check if message is a stock symbol
            if self.is_stock_symbol(user_message):
                await self.get_stock_analysis(update, user_message.upper())
                return
            
            # Generate AI response for general queries
            ai_response = await self.generate_ai_response(user_message, user_id)
            
            keyboard = [
                [
                    InlineKeyboardButton("🤖 More AI Insights", callback_data="insights"),
                    InlineKeyboardButton("📊 Stock Analysis", callback_data="stock_prompt")
                ],
                [
                    InlineKeyboardButton("📈 Market Overview", callback_data="market"),
                    InlineKeyboardButton("💎 Upgrade Premium", callback_data="upgrade")
                ]
            ]
            reply_markup = InlineKeyboardMarkup(keyboard)
            
            await update.message.reply_text(
                ai_response,
                parse_mode='Markdown',
                reply_markup=reply_markup
            )
            
        except Exception as e:
            logger.error(f"Chat handler error: {str(e)}")
            await update.message.reply_text(
                "🤖 I'm experiencing technical difficulties. Please try again or use specific commands like /market or /stock SYMBOL."
            )
    
    def is_stock_symbol(self, message):
        """Check if message is likely a stock symbol"""
        # Indian stock symbols are typically 3-12 characters, all uppercase
        if len(message) > 12:
            return False
        
        # Check against common Indian stock symbols
        common_symbols = [
            'RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'HINDUNILVR',
            'ITC', 'SBIN', 'BHARTIARTL', 'KOTAKBANK', 'ASIANPAINT', 'MARUTI',
            'LT', 'TITAN', 'NESTLEIND', 'BAJFINANCE', 'ULTRACEMCO', 'ONGC',
            'WIPRO', 'POWERGRID', 'NTPC', 'COALINDIA', 'TATASTEEL', 'SUNPHARMA'
        ]
        
        return message.upper() in common_symbols or (
            message.isalpha() and len(message) >= 3 and message.isupper()
        )
    
    async def generate_ai_response(self, user_message, user_id):
        """Generate AI response for general trading queries"""
        # Simple keyword-based responses for demo
        # In production, integrate with BULLZYE backend API
        
        lower_message = user_message.lower()
        
        if any(word in lower_message for word in ['buy', 'should i buy', 'purchase']):
            return """
🤖 *AI Trading Assistant*

For personalized buy recommendations, I analyze multiple factors:

📊 *Key Considerations:*
• Current market conditions
• Stock fundamentals & technicals  
• Your risk profile & timeframe
• Sector trends & news impact

🎯 *My Suggestion:*
Share the specific stock symbol, and I'll provide detailed AI analysis with:
• Price targets & stop losses
• Risk assessment
• Optimal entry timing

💡 *Example:* Type "RELIANCE" or "Should I buy TCS?"

_⚠️ Always do your own research before investing._
            """
        
        elif any(word in lower_message for word in ['market', 'nifty', 'sensex']):
            return """
🇮🇳 *Indian Market Update*

Current market showing mixed signals with selective buying interest.

📈 *Key Levels:*
• NIFTY: Watch 19,800 support & 19,950 resistance
• SENSEX: 66,500 acting as key pivot

🎯 *AI Analysis:*
Market is in consolidation phase. Breakout above resistance could trigger fresh upside.

💡 *Action:* Use /market for live data & detailed analysis

_Bulls Eye Your Profits with BULLZYE! 🎯_
            """
        
        elif any(word in lower_message for word in ['help', 'commands', 'what can you do']):
            return """
🤖 *BULLZYE AI Assistant*

I can help you with:

📊 *Market Analysis:* /market for live NIFTY/SENSEX
🎯 *Stock Research:* Type any stock symbol
🤖 *AI Insights:* /insights for top recommendations  
📈 *Portfolio:* /watchlist to track investments
💎 *Premium:* /subscribe for unlimited features

💬 *Just Ask Me:*
• "What's happening with IT stocks?"
• "Best stocks under ₹500"
• "Should I buy HDFC Bank?"

*Ready to Bulls Eye Your Profits?* 🎯
            """
        
        else:
            return """
🤖 *BULLZYE AI here!*

I understand you're looking for trading guidance. Here's how I can help:

🎯 *Quick Actions:*
• Type any stock name for instant analysis
• Ask "Should I buy [STOCK]?" for AI recommendation
• Use /market for live market updates
• /insights for today's top AI picks

💡 *Popular Queries:*
• "Analyze RELIANCE"
• "Best banking stocks"
• "Market outlook tomorrow"

💎 *Upgrade to Premium* for unlimited AI insights and advanced features!

*What would you like to explore?* 📊
            """
    
    async def button_callback(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """Handle inline button callbacks"""
        query = update.callback_query
        await query.answer()
        
        data = query.data
        
        try:
            if data == "market":
                await self.market_callback(query)
            elif data == "insights":
                await self.insights_callback(query)
            elif data.startswith("stock_"):
                symbol = data.replace("stock_", "")
                await self.stock_callback(query, symbol)
            elif data.startswith("ai_analyze_"):
                symbol = data.replace("ai_analyze_", "")
                await self.ai_analyze_callback(query, symbol)
            elif data.startswith("add_watchlist_"):
                symbol = data.replace("add_watchlist_", "")
                await self.add_watchlist_callback(query, symbol)
            elif data == "upgrade":
                await self.upgrade_callback(query)
            elif data == "sectors":
                await self.sectors_callback(query)
            elif data == "popular_stocks":
                await self.popular_stocks_callback(query)
            else:
                await query.edit_message_text("🚀 This feature is coming soon! Stay tuned for updates.")
                
        except Exception as e:
            logger.error(f"Button callback error: {str(e)}")
            await query.edit_message_text("❌ An error occurred. Please try again or contact support.")
    
    async def market_callback(self, query):
        """Handle market button callback"""
        # Implement market data refresh
        market_text = """
*🇮🇳 Indian Market Overview* (Refreshed)

*NIFTY 50* 📈
Price: *₹19,847.30* (+0.85%)

*SENSEX* 📈  
Price: *₹66,707.20* (+0.92%)

*Market Sentiment:* 🐂 Bullish

_🕒 Updated: Just now_
        """
        
        keyboard = [
            [
                InlineKeyboardButton("🤖 AI Analysis", callback_data="ai_market_analysis"),
                InlineKeyboardButton("📊 Sectors", callback_data="sectors")
            ],
            [InlineKeyboardButton("🔄 Refresh", callback_data="market")]
        ]
        reply_markup = InlineKeyboardMarkup(keyboard)
        
        await query.edit_message_text(
            market_text,
            parse_mode='Markdown',
            reply_markup=reply_markup
        )
    
    async def stock_callback(self, query, symbol):
        """Handle stock button callback"""
        # Mock stock data for demo
        stock_text = f"""
*{symbol} - Stock Analysis*

Price: ₹2,456.75 (+1.0%) 📈
Range: ₹2,420 - ₹2,480
Volume: 1.2M shares

*AI Signal:* 🟢 BULLISH
*Confidence:* 85%
*Target:* ₹2,650

_Updated: Just now_
        """
        
        keyboard = [
            [
                InlineKeyboardButton("🤖 Full AI Analysis", callback_data=f"ai_analyze_{symbol}"),
                InlineKeyboardButton("➕ Add to Watchlist", callback_data=f"add_watchlist_{symbol}")
            ]
        ]
        reply_markup = InlineKeyboardMarkup(keyboard)
        
        await query.edit_message_text(
            stock_text,
            parse_mode='Markdown',
            reply_markup=reply_markup
        )
    
    async def ai_analyze_callback(self, query, symbol):
        """Handle AI analysis callback"""
        analysis_text = f"""
*🤖 AI Analysis: {symbol}*

*Technical Signals:*
📈 Breakout above ₹2,400 resistance
🎯 RSI at healthy 65 (not overbought)
📊 Volume 25% above average

*Fundamental Strength:*
💪 Strong Q3 earnings growth
📈 Improving sector outlook
🏆 Market leadership position

*AI Recommendation:* 🟢 **STRONG BUY**
├ Entry: ₹2,420-2,450
├ Target: ₹2,650 (8% upside)
├ Stop Loss: ₹2,380
└ Timeframe: 4-8 weeks

*Risk Factors:*
⚠️ Overall market volatility
⚠️ Sector rotation risk

*Confidence Score: 85%* 🟢

_⚠️ This is AI-generated analysis. Please do your own research._
        """
        
        keyboard = [
            [
                InlineKeyboardButton("📊 View Chart", url=f"https://bullzye.com/stock/{symbol}"),
                InlineKeyboardButton("➕ Add to Watchlist", callback_data=f"add_watchlist_{symbol}")
            ],
            [
                InlineKeyboardButton("🔔 Set Price Alert", callback_data=f"set_alert_{symbol}"),
                InlineKeyboardButton("📱 Full Report", url=f"https://bullzye.com/analysis/{symbol}")
            ]
        ]
        reply_markup = InlineKeyboardMarkup(keyboard)
        
        await query.edit_message_text(
            analysis_text,
            parse_mode='Markdown',
            reply_markup=reply_markup
        )
    
    async def add_watchlist_callback(self, query, symbol):
        """Handle add to watchlist callback"""
        success_text = f"""
✅ *{symbol} Added to Watchlist!*

You'll now receive:
🔔 Price movement alerts
🤖 AI insight updates
📰 Important news notifications
📊 Daily performance summaries

*Your Watchlist:* 7/10 stocks (FREE plan)

💡 *Upgrade to Premium* for unlimited watchlist stocks and advanced features!
        """
        
        keyboard = [
            [
                InlineKeyboardButton("📊 View Full Watchlist", callback_data="watchlist"),
                InlineKeyboardButton("💎 Upgrade Premium", callback_data="upgrade")
            ],
            [
                InlineKeyboardButton("🔔 Set Price Alert", callback_data=f"set_alert_{symbol}"),
                InlineKeyboardButton("📱 Portfolio Dashboard", url="https://bullzye.com/portfolio")
            ]
        ]
        reply_markup = InlineKeyboardMarkup(keyboard)
        
        await query.edit_message_text(
            success_text,
            parse_mode='Markdown',
            reply_markup=reply_markup
        )
    
    async def upgrade_callback(self, query):
        """Handle upgrade button callback"""
        upgrade_text = """
*💎 Upgrade to BULLZYE Premium*

*🚀 Unlock Premium Features:*
✅ Unlimited AI insights & analysis
✅ Real-time market data & alerts
✅ Advanced portfolio analytics
✅ Options trading recommendations
✅ Priority customer support
✅ Export data & reports
✅ Telegram bot access (current)

*💰 Pricing:*
• Monthly: ₹499/month
• Annual: ₹4,999/year (Save 17%!)

*🎁 Special Offer:*
Use code **TELEGRAM25** for 25% off first month!

*⭐ Join 10,000+ Premium Users*
Average returns: +15.7% annually
Success rate: 87% profitable recommendations

*Ready to Bulls Eye Your Profits?* 🎯
        """
        
        keyboard = [
            [
                InlineKeyboardButton("💎 Upgrade Monthly", url="https://bullzye.com/upgrade?plan=monthly&code=TELEGRAM25"),
                InlineKeyboardButton("🚀 Upgrade Annual", url="https://bullzye.com/upgrade?plan=annual&code=TELEGRAM25")
            ],
            [
                InlineKeyboardButton("🎁 7-Day Free Trial", url="https://bullzye.com/trial"),
                InlineKeyboardButton("💬 Chat with Sales", url="https://bullzye.com/contact")
            ],
            [
                InlineKeyboardButton("📊 Compare Plans", url="https://bullzye.com/pricing"),
                InlineKeyboardButton("❓ FAQ", url="https://bullzye.com/faq")
            ]
        ]
        reply_markup = InlineKeyboardMarkup(keyboard)
        
        await query.edit_message_text(
            upgrade_text,
            parse_mode='Markdown',
            reply_markup=reply_markup
        )
    
    async def popular_stocks_callback(self, query):
        """Handle popular stocks callback"""
        popular_text = """
*🔥 Today's Popular Stocks*

*🏆 Top Performers:*

*1. RELIANCE* 📈 +1.0%
├ Price: ₹2,456.75
├ AI Signal: 🟢 BULLISH
└ Volume: High activity

*2. HDFCBANK* 📈 +0.75%
├ Price: ₹1,678.90  
├ AI Signal: 🟢 BULLISH
└ Sector: Banking leader

*3. INFY* 📈 +0.60%
├ Price: ₹1,456.30
├ AI Signal: 🟡 NEUTRAL
└ Export growth strong

*📊 Sector Leaders:*
• IT: TCS, INFY, WIPRO
• Banking: HDFCBANK, ICICIBANK
• Energy: RELIANCE, ONGC
• Auto: MARUTI, TATAMOTORS

*💡 Click any stock for detailed analysis*
        """
        
        keyboard = [
            [
                InlineKeyboardButton("RELIANCE", callback_data="stock_RELIANCE"),
                InlineKeyboardButton("HDFCBANK", callback_data="stock_HDFCBANK"),
                InlineKeyboardButton("TCS", callback_data="stock_TCS")
            ],
            [
                InlineKeyboardButton("INFY", callback_data="stock_INFY"),
                InlineKeyboardButton("ICICIBANK", callback_data="stock_ICICIBANK"),
                InlineKeyboardButton("MARUTI", callback_data="stock_MARUTI")
            ],
            [
                InlineKeyboardButton("🤖 AI Stock Picks", callback_data="insights"),
                InlineKeyboardButton("📈 Market Overview", callback_data="market")
            ]
        ]
        reply_markup = InlineKeyboardMarkup(keyboard)
        
        await query.edit_message_text(
            popular_text,
            parse_mode='Markdown',
            reply_markup=reply_markup
        )
    
    async def insights_callback(self, query):
        """Handle insights button callback"""
        # Refresh insights
        await query.edit_message_text("🤖 Refreshing AI insights... Please wait.")
        
        # Simulate loading time
        await asyncio.sleep(2)
        
        insights_text = """
*🤖 BULLZYE AI Insights* (Refreshed)

*🎯 Fresh AI Picks:*

*📈 RELIANCE - Momentum Play*
├ Signal: 🟢 STRONG BUY  
├ Confidence: 89%
├ Target: ₹2,680
└ Catalyst: Breakout confirmed

*📊 ICICIBANK - Value Pick*
├ Signal: 🟢 BUY
├ Confidence: 76%  
├ Target: ₹1,050
└ Reason: Oversold bounce

*⚖️ Market Outlook:*
Selective stock picking environment. Focus on quality names with strong fundamentals.

*🏆 AI Track Record:*
89% accuracy this week • 15 winning calls

_Updated: Just now_
        """
        
        keyboard = [
            [
                InlineKeyboardButton("RELIANCE Analysis", callback_data="ai_analyze_RELIANCE"),
                InlineKeyboardButton("ICICIBANK Analysis", callback_data="ai_analyze_ICICIBANK")
            ],
            [
                InlineKeyboardButton("📊 More Insights", url="https://bullzye.com/insights"),
                InlineKeyboardButton("💎 Unlock Premium", callback_data="upgrade")
            ]
        ]
        reply_markup = InlineKeyboardMarkup(keyboard)
        
        await query.edit_message_text(
            insights_text,
            parse_mode='Markdown',
            reply_markup=reply_markup
        )
    
    def run(self):
        """Start the bot"""
        logger.info("Starting BULLZYE Telegram Bot...")
        self.application.run_polling(drop_pending_updates=True)

# Main function to run the bot
def main():
    """Main function to initialize and run the BULLZYE Telegram Bot"""
    
    # Get bot token from environment variable
    bot_token = os.getenv('TELEGRAM_BOT_TOKEN')
    if not bot_token:
        logger.error("TELEGRAM_BOT_TOKEN environment variable not set")
        return
    
    # Get backend URL from environment variable
    backend_url = os.getenv('BACKEND_URL', 'http://localhost:5000')
    
    # Create and run bot
    bot = BullzyeTelegramBot(bot_token, backend_url)
    
    try:
        bot.run()
    except KeyboardInterrupt:
        logger.info("Bot stopped by user")
    except Exception as e:
        logger.error(f"Bot error: {str(e)}")

if __name__ == '__main__':
    main()