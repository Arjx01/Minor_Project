"""
BULLZYE - AI-Powered Trading Assistant Backend
Bulls Eye Your Profits - Complete Flask application for Indian stock market analysis
"""

import os
import logging
from datetime import datetime, timedelta
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
import yfinance as yf
import anthropic
import requests
import json
from apscheduler.schedulers.background import BackgroundScheduler

# Initialize Flask app
app = Flask(__name__)

# Configuration
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'bullzye-secret-key-2025')
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///bullzye.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'bullzye-jwt-secret-2025')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=30)

# Initialize extensions
db = SQLAlchemy(app)
jwt = JWTManager(app)
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Claude AI client
anthropic_client = anthropic.Anthropic(
    api_key=os.getenv('ANTHROPIC_API_KEY', 'your-claude-api-key-here')
)

# Database Models
class User(db.Model):
    """User model for authentication and subscription management"""
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=False)
    password_hash = db.Column(db.String(200), nullable=False)
    subscription = db.Column(db.String(20), default='free')  # free, premium, pro
    telegram_id = db.Column(db.String(50), unique=True, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_login = db.Column(db.DateTime, default=datetime.utcnow)
    ai_queries_today = db.Column(db.Integer, default=0)
    last_query_date = db.Column(db.Date, default=datetime.utcnow().date)
    
    # Relationships
    watchlist = db.relationship('Watchlist', backref='user', lazy=True, cascade='all, delete-orphan')
    portfolios = db.relationship('Portfolio', backref='user', lazy=True, cascade='all, delete-orphan')
    alerts = db.relationship('Alert', backref='user', lazy=True, cascade='all, delete-orphan')

class Stock(db.Model):
    """Stock master data model"""
    id = db.Column(db.Integer, primary_key=True)
    symbol = db.Column(db.String(20), unique=True, nullable=False)
    name = db.Column(db.String(200), nullable=False)
    sector = db.Column(db.String(100))
    market_cap = db.Column(db.Float)
    exchange = db.Column(db.String(10), default='NSE')  # NSE, BSE
    last_updated = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Current price data
    current_price = db.Column(db.Float)
    change = db.Column(db.Float)
    change_percent = db.Column(db.Float)
    volume = db.Column(db.BigInteger)
    day_high = db.Column(db.Float)
    day_low = db.Column(db.Float)
    pe_ratio = db.Column(db.Float)

class StockPrice(db.Model):
    """Historical stock price data"""
    id = db.Column(db.Integer, primary_key=True)
    stock_id = db.Column(db.Integer, db.ForeignKey('stock.id'), nullable=False)
    price = db.Column(db.Float, nullable=False)
    volume = db.Column(db.BigInteger)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    timeframe = db.Column(db.String(10), default='1D')  # 1M, 5M, 15M, 1H, 1D

class Watchlist(db.Model):
    """User's stock watchlist"""
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    stock_id = db.Column(db.Integer, db.ForeignKey('stock.id'), nullable=False)
    added_at = db.Column(db.DateTime, default=datetime.utcnow)

class Portfolio(db.Model):
    """User's portfolio holdings"""
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    stock_id = db.Column(db.Integer, db.ForeignKey('stock.id'), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    avg_price = db.Column(db.Float, nullable=False)
    current_price = db.Column(db.Float, nullable=False)
    last_updated = db.Column(db.DateTime, default=datetime.utcnow)

class AIInsight(db.Model):
    """AI-generated trading insights"""
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)
    stock_symbol = db.Column(db.String(20), nullable=False)
    insight_type = db.Column(db.String(20), nullable=False)  # bullish, bearish, neutral
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    confidence_score = db.Column(db.Integer, nullable=False)  # 0-100
    target_price = db.Column(db.Float)
    stop_loss = db.Column(db.Float)
    timeframe = db.Column(db.String(50))
    action_recommendation = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    is_public = db.Column(db.Boolean, default=False)  # Public insights for all users

class Alert(db.Model):
    """Price alerts and notifications"""
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    stock_id = db.Column(db.Integer, db.ForeignKey('stock.id'), nullable=False)
    alert_type = db.Column(db.String(20), nullable=False)  # price_above, price_below, volume_spike
    trigger_value = db.Column(db.Float, nullable=False)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    triggered_at = db.Column(db.DateTime, nullable=True)

# Stock Data Fetcher Class
class BullzyeDataFetcher:
    """
    Advanced stock data fetcher for Indian markets
    Supports NSE, BSE stocks with multiple data sources
    """
    
    def __init__(self):
        self.nse_symbols = self._load_indian_stocks()
        self.session = requests.Session()
    
    def _load_indian_stocks(self):
        """Load popular Indian stock symbols for yfinance"""
        return {
            'RELIANCE': 'RELIANCE.NS',
            'TCS': 'TCS.NS',
            'HDFCBANK': 'HDFCBANK.NS',
            'INFY': 'INFY.NS',
            'ICICIBANK': 'ICICIBANK.NS',
            'HINDUNILVR': 'HINDUNILVR.NS',
            'ITC': 'ITC.NS',
            'SBIN': 'SBIN.NS',
            'BHARTIARTL': 'BHARTIARTL.NS',
            'KOTAKBANK': 'KOTAKBANK.NS',
            'ASIANPAINT': 'ASIANPAINT.NS',
            'MARUTI': 'MARUTI.NS',
            'LT': 'LT.NS',
            'TITAN': 'TITAN.NS',
            'NESTLEIND': 'NESTLEIND.NS',
            'BAJFINANCE': 'BAJFINANCE.NS',
            'ULTRACEMCO': 'ULTRACEMCO.NS',
            'ONGC': 'ONGC.NS',
            'WIPRO': 'WIPRO.NS',
            'POWERGRID': 'POWERGRID.NS'
        }
    
    def get_stock_data(self, symbol):
        """
        Fetch comprehensive stock data for a given symbol
        Returns current price, change, volume, technical indicators
        """
        try:
            # Convert to yfinance format
            yf_symbol = self.nse_symbols.get(symbol, f"{symbol}.NS")
            
            # Fetch stock data
            stock = yf.Ticker(yf_symbol)
            info = stock.info
            hist = stock.history(period="5d", interval="1d")
            
            if hist.empty:
                logger.warning(f"No data available for {symbol}")
                return None
            
            # Calculate current metrics
            current_price = hist['Close'].iloc[-1]
            previous_close = info.get('previousClose', hist['Close'].iloc[-2] if len(hist) > 1 else current_price)
            
            change = current_price - previous_close
            change_percent = (change / previous_close) * 100
            
            # Technical indicators
            sma_20 = hist['Close'].rolling(window=min(20, len(hist))).mean().iloc[-1]
            volume_avg = hist['Volume'].rolling(window=min(10, len(hist))).mean().iloc[-1]
            volume_ratio = hist['Volume'].iloc[-1] / volume_avg if volume_avg > 0 else 1
            
            return {
                'symbol': symbol,
                'name': info.get('longName', symbol),
                'price': round(float(current_price), 2),
                'change': round(float(change), 2),
                'change_percent': round(float(change_percent), 2),
                'volume': int(hist['Volume'].iloc[-1]),
                'volume_ratio': round(float(volume_ratio), 2),
                'day_high': round(float(hist['High'].iloc[-1]), 2),
                'day_low': round(float(hist['Low'].iloc[-1]), 2),
                'sma_20': round(float(sma_20), 2) if not pd.isna(sma_20) else None,
                'market_cap': info.get('marketCap'),
                'sector': info.get('sector'),
                'pe_ratio': info.get('trailingPE'),
                'pb_ratio': info.get('priceToBook'),
                'div_yield': info.get('dividendYield'),
                'beta': info.get('beta'),
                'timestamp': datetime.now().isoformat(),
                'exchange': 'NSE'
            }
            
        except Exception as e:
            logger.error(f"Error fetching data for {symbol}: {str(e)}")
            return None
    
    def get_market_overview(self):
        """Get Indian market indices overview"""
        try:
            # Fetch NIFTY 50 and SENSEX
            nifty = yf.Ticker("^NSEI")
            sensex = yf.Ticker("^BSESN")
            
            nifty_data = nifty.history(period="2d")
            sensex_data = sensex.history(period="2d")
            
            if nifty_data.empty or sensex_data.empty:
                logger.warning("Market data not available")
                return None
            
            # Calculate changes
            nifty_current = nifty_data['Close'].iloc[-1]
            nifty_prev = nifty_data['Close'].iloc[-2] if len(nifty_data) > 1 else nifty_current
            nifty_change = ((nifty_current - nifty_prev) / nifty_prev) * 100
            
            sensex_current = sensex_data['Close'].iloc[-1]
            sensex_prev = sensex_data['Close'].iloc[-2] if len(sensex_data) > 1 else sensex_current
            sensex_change = ((sensex_current - sensex_prev) / sensex_prev) * 100
            
            # Market sentiment
            sentiment = "bullish" if nifty_change > 0 and sensex_change > 0 else "bearish" if nifty_change < 0 and sensex_change < 0 else "neutral"
            
            return {
                'nifty': {
                    'value': round(float(nifty_current), 2),
                    'change': round(float(nifty_change), 2),
                    'volume': int(nifty_data['Volume'].iloc[-1])
                },
                'sensex': {
                    'value': round(float(sensex_current), 2),
                    'change': round(float(sensex_change), 2),
                    'volume': int(sensex_data['Volume'].iloc[-1])
                },
                'sentiment': sentiment,
                'timestamp': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error fetching market overview: {str(e)}")
            return None
    
    def get_sector_performance(self):
        """Get sector-wise performance data"""
        sectors = {
            'NIFTY_IT': '^CNXIT',
            'NIFTY_BANK': '^NSEBANK',
            'NIFTY_AUTO': '^CNXAUTO',
            'NIFTY_PHARMA': '^CNXPHARMA',
            'NIFTY_FMCG': '^CNXFMCG',
            'NIFTY_METAL': '^CNXMETAL'
        }
        
        sector_data = {}
        for sector_name, symbol in sectors.items():
            try:
                ticker = yf.Ticker(symbol)
                hist = ticker.history(period="2d")
                
                if not hist.empty:
                    current = hist['Close'].iloc[-1]
                    previous = hist['Close'].iloc[-2] if len(hist) > 1 else current
                    change = ((current - previous) / previous) * 100
                    
                    sector_data[sector_name] = {
                        'name': sector_name.replace('NIFTY_', '').replace('_', ' ').title(),
                        'value': round(float(current), 2),
                        'change': round(float(change), 2)
                    }
            except Exception as e:
                logger.error(f"Error fetching {sector_name}: {str(e)}")
                continue
        
        return sector_data

# AI Insight Generator using Claude
class BullzyeAI:
    """
    Advanced AI insight generator using Claude AI
    Specialized for Indian stock market analysis
    """
    
    def __init__(self, anthropic_client):
        self.client = anthropic_client
        self.system_prompt = """
        You are BULLZYE AI, an expert trading assistant specialized in Indian stock markets (NSE/BSE).
        Your goal is to help retail traders aged 18-35 make informed investment decisions.
        
        Key principles:
        1. Always provide actionable insights with specific price targets and risk levels
        2. Consider Indian market context, regulations, and sentiment
        3. Focus on risk management and capital preservation
        4. Use simple language that young traders can understand
        5. Always include disclaimers about market risks
        6. Provide confidence scores (0-100) for your analysis
        
        Analysis framework:
        - Technical Analysis: Support/resistance, moving averages, RSI, MACD
        - Fundamental Analysis: P/E ratios, sector trends, company performance
        - Market Context: Overall market sentiment, sector rotation, FII/DII activity
        - Risk Assessment: Volatility, liquidity, correlation with market
        """
    
    def generate_stock_insight(self, stock_data, historical_context=None):
        """
        Generate comprehensive AI insight for a specific stock
        """
        try:
            context = self._prepare_analysis_context(stock_data, historical_context)
            
            prompt = f"""
            Analyze the following Indian stock and provide a comprehensive trading insight:

            {context}

            Provide analysis in JSON format:
            {{
                "sentiment": "bullish|bearish|neutral",
                "confidence": 85,
                "title": "Concise insight title",
                "analysis": "Detailed technical and fundamental analysis",
                "target_price": 2650,
                "stop_loss": 2380,
                "timeframe": "1-3 months",
                "key_levels": ["2420 support", "2500 resistance"],
                "risk_factors": ["Market volatility", "Sector headwinds"],
                "recommendation": "BUY|SELL|HOLD with specific action points",
                "rationale": "Why this recommendation makes sense"
            }}
            
            Focus on actionable insights for Indian retail traders.
            """
            
            response = self.client.messages.create(
                model="claude-3-sonnet-20240229",
                max_tokens=1200,
                system=self.system_prompt,
                messages=[{"role": "user", "content": prompt}]
            )
            
            # Parse AI response
            insight_json = json.loads(response.content[0].text)
            
            return {
                'stock_symbol': stock_data['symbol'],
                'insight_type': insight_json['sentiment'],
                'title': insight_json['title'],
                'content': insight_json['analysis'],
                'confidence_score': insight_json['confidence'],
                'target_price': insight_json.get('target_price'),
                'stop_loss': insight_json.get('stop_loss'),
                'timeframe': insight_json['timeframe'],
                'action_recommendation': insight_json['recommendation'],
                'key_levels': insight_json.get('key_levels', []),
                'risk_factors': insight_json.get('risk_factors', []),
                'rationale': insight_json.get('rationale', ''),
                'created_at': datetime.utcnow()
            }
            
        except json.JSONDecodeError:
            logger.error("Failed to parse AI response as JSON")
            return self._generate_fallback_insight(stock_data)
        except Exception as e:
            logger.error(f"Error generating AI insight: {str(e)}")
            return None
    
    def generate_market_commentary(self, market_data, top_stocks=None):
        """Generate daily market commentary and outlook"""
        try:
            prompt = f"""
            Generate a daily market commentary for Indian stock market:
            
            Market Data:
            - NIFTY 50: {market_data['nifty']['value']} ({market_data['nifty']['change']:+.2f}%)
            - SENSEX: {market_data['sensex']['value']} ({market_data['sensex']['change']:+.2f}%)
            - Overall Sentiment: {market_data['sentiment']}
            
            Provide a concise market commentary (150-200 words) covering:
            1. Market performance summary
            2. Key driving factors
            3. Sector highlights
            4. Tomorrow's outlook
            5. Key levels to watch
            
            Use engaging language for young traders.
            """
            
            response = self.client.messages.create(
                model="claude-3-sonnet-20240229",
                max_tokens=800,
                system=self.system_prompt,
                messages=[{"role": "user", "content": prompt}]
            )
            
            return {
                'commentary': response.content[0].text,
                'market_sentiment': market_data['sentiment'],
                'created_at': datetime.utcnow()
            }
            
        except Exception as e:
            logger.error(f"Error generating market commentary: {str(e)}")
            return None
    
    def chat_response(self, user_message, user_context=None):
        """Generate conversational AI response for chat interface"""
        try:
            context_info = f"\nUser Context: {user_context}" if user_context else ""
            
            prompt = f"""
            User Question: {user_message}
            {context_info}
            
            Respond as BULLZYE AI assistant. Keep responses:
            - Conversational and engaging
            - Focused on actionable advice
            - Include relevant examples from Indian markets
            - Maximum 200 words
            - Always include risk disclaimers
            """
            
            response = self.client.messages.create(
                model="claude-3-sonnet-20240229",
                max_tokens=600,
                system=self.system_prompt,
                messages=[{"role": "user", "content": prompt}]
            )
            
            return response.content[0].text
            
        except Exception as e:
            logger.error(f"Error generating chat response: {str(e)}")
            return "I'm experiencing technical difficulties. Please try again or contact support."
    
    def _prepare_analysis_context(self, stock_data, historical_context):
        """Prepare comprehensive context for AI analysis"""
        context = f"""
        Stock: {stock_data['symbol']} - {stock_data['name']}
        Current Price: ₹{stock_data['price']}
        Change: ₹{stock_data['change']} ({stock_data['change_percent']}%)
        Volume: {stock_data['volume']} (Ratio: {stock_data.get('volume_ratio', 1):.2f}x)
        Day Range: ₹{stock_data['day_low']} - ₹{stock_data['day_high']}
        Sector: {stock_data.get('sector', 'N/A')}
        Market Cap: ₹{stock_data.get('market_cap', 'N/A')}
        P/E Ratio: {stock_data.get('pe_ratio', 'N/A')}
        20-day SMA: ₹{stock_data.get('sma_20', 'N/A')}
        Beta: {stock_data.get('beta', 'N/A')}
        """
        
        if historical_context:
            context += f"\nHistorical Context: {historical_context}"
        
        return context
    
    def _generate_fallback_insight(self, stock_data):
        """Generate basic insight when AI fails"""
        change_type = "bullish" if stock_data['change_percent'] > 0 else "bearish" if stock_data['change_percent'] < 0 else "neutral"
        
        return {
            'stock_symbol': stock_data['symbol'],
            'insight_type': change_type,
            'title': f"{stock_data['symbol']} Technical Update",
            'content': f"Stock is currently trading at ₹{stock_data['price']} with a {stock_data['change_percent']:.2f}% change. Volume activity is {stock_data.get('volume_ratio', 1):.1f}x normal levels.",
            'confidence_score': 50,
            'timeframe': "Short term",
            'action_recommendation': "Monitor for further confirmation",
            'created_at': datetime.utcnow()
        }

# Initialize services
data_fetcher = BullzyeDataFetcher()
bullzye_ai = BullzyeAI(anthropic_client)

# Utility functions
def check_subscription_limits(user):
    """Check if user has exceeded their subscription limits"""
    today = datetime.utcnow().date()
    
    # Reset daily counter if new day
    if user.last_query_date != today:
        user.ai_queries_today = 0
        user.last_query_date = today
        db.session.commit()
    
    # Check limits based on subscription
    limits = {
        'free': 5,
        'premium': 100,
        'pro': -1  # Unlimited
    }
    
    limit = limits.get(user.subscription, 5)
    if limit == -1:  # Unlimited
        return True
    
    return user.ai_queries_today < limit

def increment_ai_usage(user):
    """Increment user's AI usage counter"""
    user.ai_queries_today += 1
    db.session.commit()

# API Routes

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'BULLZYE API',
        'version': '1.0.0',
        'timestamp': datetime.utcnow().isoformat()
    })

@app.route('/api/auth/register', methods=['POST'])
def register():
    """User registration endpoint"""
    try:
        data = request.get_json()
        name = data.get('name', '').strip()
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')
        
        # Validation
        if not all([name, email, password]):
            return jsonify({'error': 'All fields are required'}), 400
        
        if len(password) < 6:
            return jsonify({'error': 'Password must be at least 6 characters'}), 400
        
        if User.query.filter_by(email=email).first():
            return jsonify({'error': 'Email already registered'}), 400
        
        # Create new user
        user = User(
            name=name,
            email=email,
            password_hash=generate_password_hash(password),
            subscription='free'
        )
        
        db.session.add(user)
        db.session.commit()
        
        # Generate access token
        access_token = create_access_token(identity=user.id)
        
        return jsonify({
            'access_token': access_token,
            'user': {
                'id': user.id,
                'name': user.name,
                'email': user.email,
                'subscription': user.subscription
            },
            'message': '🎯 Welcome to BULLZYE! Bulls Eye Your Profits!'
        }), 201
        
    except Exception as e:
        logger.error(f"Registration error: {str(e)}")
        return jsonify({'error': 'Registration failed'}), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    """User login endpoint"""
    try:
        data = request.get_json()
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')
        
        if not email or not password:
            return jsonify({'error': 'Email and password required'}), 400
        
        user = User.query.filter_by(email=email).first()
        
        if user and check_password_hash(user.password_hash, password):
            # Update last login
            user.last_login = datetime.utcnow()
            db.session.commit()
            
            # Generate access token
            access_token = create_access_token(identity=user.id)
            
            return jsonify({
                'access_token': access_token,
                'user': {
                    'id': user.id,
                    'name': user.name,
                    'email': user.email,
                    'subscription': user.subscription,
                    'ai_queries_remaining': max(0, {'free': 5, 'premium': 100, 'pro': 999}[user.subscription] - user.ai_queries_today)
                },
                'message': f'Welcome back to BULLZYE, {user.name}! 🐂'
            })
        
        return jsonify({'error': 'Invalid email or password'}), 401
        
    except Exception as e:
        logger.error(f"Login error: {str(e)}")
        return jsonify({'error': 'Login failed'}), 500

@app.route('/api/market/overview', methods=['GET'])
def get_market_overview():
    """Get Indian market overview (NIFTY, SENSEX)"""
    try:
        market_data = data_fetcher.get_market_overview()
        
        if market_data:
            return jsonify(market_data)
        else:
            return jsonify({'error': 'Market data temporarily unavailable'}), 503
            
    except Exception as e:
        logger.error(f"Market overview error: {str(e)}")
        return jsonify({'error': 'Failed to fetch market data'}), 500

@app.route('/api/market/sectors', methods=['GET'])
def get_sector_performance():
    """Get sector-wise performance"""
    try:
        sector_data = data_fetcher.get_sector_performance()
        return jsonify(sector_data)
    except Exception as e:
        logger.error(f"Sector data error: {str(e)}")
        return jsonify({'error': 'Failed to fetch sector data'}), 500

@app.route('/api/stocks/<symbol>', methods=['GET'])
def get_stock_data(symbol):
    """Get comprehensive data for a specific stock"""
    try:
        symbol = symbol.upper().strip()
        stock_data = data_fetcher.get_stock_data(symbol)
        
        if stock_data:
            # Update database if stock exists
            stock = Stock.query.filter_by(symbol=symbol).first()
            if stock:
                stock.current_price = stock_data['price']
                stock.change = stock_data['change']
                stock.change_percent = stock_data['change_percent']
                stock.volume = stock_data['volume']
                stock.day_high = stock_data['day_high']
                stock.day_low = stock_data['day_low']
                stock.last_updated = datetime.utcnow()
                db.session.commit()
            
            return jsonify(stock_data)
        else:
            return jsonify({'error': f'Stock {symbol} not found or data unavailable'}), 404
            
    except Exception as e:
        logger.error(f"Stock data error for {symbol}: {str(e)}")
        return jsonify({'error': 'Failed to fetch stock data'}), 500

@app.route('/api/ai/insight/<symbol>', methods=['POST'])
@jwt_required()
def generate_stock_insight(symbol):
    """Generate AI-powered insight for a specific stock"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Check subscription limits
        if not check_subscription_limits(user):
            return jsonify({
                'error': f'Daily AI limit reached. Upgrade to Premium for more insights!',
                'upgrade_url': '/subscription'
            }), 403
        
        # Get stock data
        symbol = symbol.upper().strip()
        stock_data = data_fetcher.get_stock_data(symbol)
        
        if not stock_data:
            return jsonify({'error': f'Stock {symbol} not found'}), 404
        
        # Generate AI insight
        insight_data = bullzye_ai.generate_stock_insight(stock_data)
        
        if not insight_data:
            return jsonify({'error': 'Failed to generate insight'}), 500
        
        # Save insight to database
        insight = AIInsight(
            user_id=user_id,
            stock_symbol=insight_data['stock_symbol'],
            insight_type=insight_data['insight_type'],
            title=insight_data['title'],
            content=insight_data['content'],
            confidence_score=insight_data['confidence_score'],
            target_price=insight_data.get('target_price'),
            stop_loss=insight_data.get('stop_loss'),
            timeframe=insight_data['timeframe'],
            action_recommendation=insight_data['action_recommendation']
        )
        
        db.session.add(insight)
        
        # Increment usage counter
        increment_ai_usage(user)
        
        db.session.commit()
        
        # Return insight with additional metadata
        response_data = {
            'insight': {
                'id': insight.id,
                'stock_symbol': insight.stock_symbol,
                'insight_type': insight.insight_type,
                'title': insight.title,
                'content': insight.content,
                'confidence_score': insight.confidence_score,
                'target_price': insight.target_price,
                'stop_loss': insight.stop_loss,
                'timeframe': insight.timeframe,
                'action_recommendation': insight.action_recommendation,
                'key_levels': insight_data.get('key_levels', []),
                'risk_factors': insight_data.get('risk_factors', []),
                'rationale': insight_data.get('rationale', ''),
                'created_at': insight.created_at.isoformat()
            },
            'stock_data': stock_data,
            'ai_queries_remaining': max(0, {'free': 5, 'premium': 100, 'pro': 999}[user.subscription] - user.ai_queries_today)
        }
        
        return jsonify(response_data), 201
        
    except Exception as e:
        logger.error(f"AI insight generation error: {str(e)}")
        return jsonify({'error': 'Failed to generate AI insight'}), 500

@app.route('/api/ai/chat', methods=['POST'])
@jwt_required()
def ai_chat():
    """AI chat endpoint for conversational trading assistance"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Check subscription limits for chat
        if not check_subscription_limits(user):
            return jsonify({
                'error': 'Daily AI limit reached. Upgrade to Premium for unlimited chat!',
                'upgrade_url': '/subscription'
            }), 403
        
        data = request.get_json()
        user_message = data.get('message', '').strip()
        
        if not user_message:
            return jsonify({'error': 'Message cannot be empty'}), 400
        
        # Prepare user context
        user_context = f"Subscription: {user.subscription}, Queries today: {user.ai_queries_today}"
        
        # Generate AI response
        ai_response = bullzye_ai.chat_response(user_message, user_context)
        
        # Increment usage counter
        increment_ai_usage(user)
        
        return jsonify({
            'response': ai_response,
            'timestamp': datetime.utcnow().isoformat(),
            'ai_queries_remaining': max(0, {'free': 5, 'premium': 100, 'pro': 999}[user.subscription] - user.ai_queries_today)
        })
        
    except Exception as e:
        logger.error(f"AI chat error: {str(e)}")
        return jsonify({'error': 'AI chat temporarily unavailable'}), 500

@app.route('/api/watchlist', methods=['GET'])
@jwt_required()
def get_watchlist():
    """Get user's watchlist with current prices"""
    try:
        user_id = get_jwt_identity()
        
        # Get user's watchlist
        watchlist_items = db.session.query(Watchlist, Stock).join(Stock).filter(
            Watchlist.user_id == user_id
        ).all()
        
        watchlist_data = []
        for watchlist_item, stock in watchlist_items:
            # Get current price data
            current_data = data_fetcher.get_stock_data(stock.symbol)
            if current_data:
                watchlist_data.append({
                    'id': watchlist_item.id,
                    'symbol': stock.symbol,
                    'name': stock.name,
                    'price': current_data['price'],
                    'change': current_data['change'],
                    'change_percent': current_data['change_percent'],
                    'volume': current_data['volume'],
                    'sector': stock.sector,
                    'added_at': watchlist_item.added_at.isoformat()
                })
        
        return jsonify({
            'watchlist': watchlist_data,
            'total_count': len(watchlist_data)
        })
        
    except Exception as e:
        logger.error(f"Watchlist fetch error: {str(e)}")
        return jsonify({'error': 'Failed to fetch watchlist'}), 500

@app.route('/api/watchlist', methods=['POST'])
@jwt_required()
def add_to_watchlist():
    """Add stock to user's watchlist"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        symbol = data.get('symbol', '').upper().strip()
        
        if not symbol:
            return jsonify({'error': 'Stock symbol required'}), 400
        
        # Verify stock exists and get data
        stock_data = data_fetcher.get_stock_data(symbol)
        if not stock_data:
            return jsonify({'error': f'Stock {symbol} not found'}), 404
        
        # Check if stock exists in database
        stock = Stock.query.filter_by(symbol=symbol).first()
        if not stock:
            # Create new stock record
            stock = Stock(
                symbol=symbol,
                name=stock_data['name'],
                sector=stock_data.get('sector'),
                market_cap=stock_data.get('market_cap'),
                current_price=stock_data['price'],
                change=stock_data['change'],
                change_percent=stock_data['change_percent']
            )
            db.session.add(stock)
            db.session.commit()
        
        # Check if already in watchlist
        existing = Watchlist.query.filter_by(user_id=user_id, stock_id=stock.id).first()
        if existing:
            return jsonify({'error': f'{symbol} is already in your watchlist'}), 400
        
        # Add to watchlist
        watchlist_item = Watchlist(user_id=user_id, stock_id=stock.id)
        db.session.add(watchlist_item)
        db.session.commit()
        
        return jsonify({
            'message': f'{symbol} added to watchlist successfully! 🎯',
            'stock': {
                'symbol': stock.symbol,
                'name': stock.name,
                'price': stock_data['price']
            }
        }), 201
        
    except Exception as e:
        logger.error(f"Add to watchlist error: {str(e)}")
        return jsonify({'error': 'Failed to add stock to watchlist'}), 500

@app.route('/api/insights', methods=['GET'])
@jwt_required()
def get_user_insights():
    """Get user's AI insights history"""
    try:
        user_id = get_jwt_identity()
        
        # Get recent insights
        insights = AIInsight.query.filter_by(user_id=user_id).order_by(
            AIInsight.created_at.desc()
        ).limit(20).all()
        
        insights_data = []
        for insight in insights:
            insights_data.append({
                'id': insight.id,
                'stock_symbol': insight.stock_symbol,
                'insight_type': insight.insight_type,
                'title': insight.title,
                'content': insight.content,
                'confidence_score': insight.confidence_score,
                'target_price': insight.target_price,
                'stop_loss': insight.stop_loss,
                'timeframe': insight.timeframe,
                'action_recommendation': insight.action_recommendation,
                'created_at': insight.created_at.isoformat()
            })
        
        return jsonify({
            'insights': insights_data,
            'total_count': len(insights_data)
        })
        
    except Exception as e:
        logger.error(f"Get insights error: {str(e)}")
        return jsonify({'error': 'Failed to fetch insights'}), 500

@app.route('/api/market/commentary', methods=['GET'])
def get_market_commentary():
    """Get AI-generated daily market commentary"""
    try:
        # Get market data
        market_data = data_fetcher.get_market_overview()
        if not market_data:
            return jsonify({'error': 'Market data unavailable'}), 503
        
        # Generate AI commentary
        commentary = bullzye_ai.generate_market_commentary(market_data)
        
        if commentary:
            return jsonify(commentary)
        else:
            return jsonify({'error': 'Failed to generate market commentary'}), 500
            
    except Exception as e:
        logger.error(f"Market commentary error: {str(e)}")
        return jsonify({'error': 'Failed to get market commentary'}), 500

@app.route('/api/user/profile', methods=['GET'])
@jwt_required()
def get_user_profile():
    """Get user profile information"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Calculate usage statistics
        total_insights = AIInsight.query.filter_by(user_id=user_id).count()
        watchlist_count = Watchlist.query.filter_by(user_id=user_id).count()
        
        return jsonify({
            'user': {
                'id': user.id,
                'name': user.name,
                'email': user.email,
                'subscription': user.subscription,
                'created_at': user.created_at.isoformat(),
                'last_login': user.last_login.isoformat(),
                'ai_queries_today': user.ai_queries_today,
                'ai_queries_remaining': max(0, {'free': 5, 'premium': 100, 'pro': 999}[user.subscription] - user.ai_queries_today)
            },
            'statistics': {
                'total_ai_insights': total_insights,
                'watchlist_stocks': watchlist_count,
                'member_since_days': (datetime.utcnow() - user.created_at).days
            }
        })
        
    except Exception as e:
        logger.error(f"User profile error: {str(e)}")
        return jsonify({'error': 'Failed to fetch user profile'}), 500

# Background Tasks
def update_stock_prices():
    """Background task to update stock prices"""
    logger.info("Starting stock price update...")
    
    try:
        # Get all tracked stocks
        stocks = Stock.query.all()
        updated_count = 0
        
        for stock in stocks:
            try:
                # Fetch current data
                current_data = data_fetcher.get_stock_data(stock.symbol)
                if current_data:
                    # Update stock record
                    stock.current_price = current_data['price']
                    stock.change = current_data['change']
                    stock.change_percent = current_data['change_percent']
                    stock.volume = current_data['volume']
                    stock.day_high = current_data['day_high']
                    stock.day_low = current_data['day_low']
                    stock.last_updated = datetime.utcnow()
                    
                    # Store historical price
                    price_record = StockPrice(
                        stock_id=stock.id,
                        price=current_data['price'],
                        volume=current_data['volume'],
                        timestamp=datetime.utcnow()
                    )
                    db.session.add(price_record)
                    updated_count += 1
                    
            except Exception as e:
                logger.error(f"Error updating {stock.symbol}: {str(e)}")
                continue
        
        # Commit all updates
        db.session.commit()
        logger.info(f"Updated {updated_count} stocks successfully")
        
    except Exception as e:
        logger.error(f"Stock update task failed: {str(e)}")
        db.session.rollback()

def generate_daily_insights():
    """Generate daily AI insights for popular stocks"""
    logger.info("Generating daily AI insights...")
    
    try:
        popular_stocks = ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK']
        
        for symbol in popular_stocks:
            try:
                # Get stock data
                stock_data = data_fetcher.get_stock_data(symbol)
                if not stock_data:
                    continue
                
                # Generate AI insight
                insight_data = bullzye_ai.generate_stock_insight(stock_data)
                if not insight_data:
                    continue
                
                # Save as public insight (user_id = None for public insights)
                insight = AIInsight(
                    user_id=None,  # Public insight
                    stock_symbol=insight_data['stock_symbol'],
                    insight_type=insight_data['insight_type'],
                    title=insight_data['title'],
                    content=insight_data['content'],
                    confidence_score=insight_data['confidence_score'],
                    target_price=insight_data.get('target_price'),
                    stop_loss=insight_data.get('stop_loss'),
                    timeframe=insight_data['timeframe'],
                    action_recommendation=insight_data['action_recommendation'],
                    is_public=True
                )
                
                db.session.add(insight)
                logger.info(f"Generated insight for {symbol}")
                
            except Exception as e:
                logger.error(f"Error generating insight for {symbol}: {str(e)}")
                continue
        
        db.session.commit()
        logger.info("Daily insights generation completed")
        
    except Exception as e:
        logger.error(f"Daily insights task failed: {str(e)}")
        db.session.rollback()

# Initialize database and start scheduler
def initialize_app():
    """Initialize database and start background tasks"""
    with app.app_context():
        # Create all tables
        db.create_all()
        
        # Initialize popular Indian stocks
        popular_stocks = [
            ('RELIANCE', 'Reliance Industries Limited', 'Energy'),
            ('TCS', 'Tata Consultancy Services', 'IT'),
            ('HDFCBANK', 'HDFC Bank Limited', 'Banking'),
            ('INFY', 'Infosys Limited', 'IT'),
            ('ICICIBANK', 'ICICI Bank Limited', 'Banking'),
            ('HINDUNILVR', 'Hindustan Unilever Limited', 'FMCG'),
            ('ITC', 'ITC Limited', 'FMCG'),
            ('SBIN', 'State Bank of India', 'Banking'),
            ('BHARTIARTL', 'Bharti Airtel Limited', 'Telecom'),
            ('KOTAKBANK', 'Kotak Mahindra Bank', 'Banking')
        ]
        
        for symbol, name, sector in popular_stocks:
            if not Stock.query.filter_by(symbol=symbol).first():
                stock = Stock(symbol=symbol, name=name, sector=sector)
                db.session.add(stock)
        
        try:
            db.session.commit()
            logger.info("Database initialized successfully")
        except Exception as e:
            logger.error(f"Database initialization error: {str(e)}")
            db.session.rollback()
        
        # Start background scheduler
        scheduler = BackgroundScheduler()
        
        # Update stock prices every 15 minutes during market hours
        scheduler.add_job(
            func=update_stock_prices,
            trigger="interval",
            minutes=15,
            id='update_stock_prices'
        )
        
        # Generate daily insights at market open (9:15 AM IST)
        scheduler.add_job(
            func=generate_daily_insights,
            trigger="cron",
            hour=9,
            minute=15,
            id='daily_insights'
        )
        
        scheduler.start()
        logger.info("Background scheduler started")

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'API endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    db.session.rollback()
    return jsonify({'error': 'Internal server error'}), 500

@app.errorhandler(jwt.exceptions.JWTExtendedException)
def handle_jwt_exceptions(e):
    return jsonify({'error': 'Authentication required'}), 401

if __name__ == '__main__':
    initialize_app()
    app.run(debug=True, host='0.0.0.0', port=5000)