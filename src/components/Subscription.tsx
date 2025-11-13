import React, { useState } from 'react';
import { 
  Crown, 
  Check, 
  X, 
  Zap, 
  TrendingUp, 
  Shield, 
  Bell, 
  Users,
  CreditCard,
  Gift
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const features = {
  free: [
    'Basic market data',
    'Limited AI insights (5/day)',
    'Basic portfolio tracking',
    'Standard alerts',
    'Community access'
  ],
  premium: [
    'Real-time market data',
    'Unlimited AI insights',
    'Advanced portfolio analytics',
    'Smart alerts & notifications',
    'Priority customer support',
    'Advanced charting tools',
    'Sector analysis reports',
    'Options trading insights',
    'Telegram bot access',
    'Export portfolio data'
  ]
};

const plans = [
  {
    name: 'Free',
    price: 0,
    period: 'Forever',
    description: 'Perfect for beginners getting started with AI trading insights',
    features: features.free,
    buttonText: 'Current Plan',
    popular: false,
    color: 'gray'
  },
  {
    name: 'Premium',
    price: 499,
    period: 'month',
    originalPrice: 999,
    description: 'Complete AI-powered trading assistant for serious traders',
    features: features.premium,
    buttonText: 'Upgrade Now',
    popular: true,
    color: 'blue'
  },
  {
    name: 'Premium Annual',
    price: 4999,
    period: 'year',
    originalPrice: 5988,
    monthlyPrice: 416,
    description: 'Best value! Save 2 months with annual subscription',
    features: features.premium,
    buttonText: 'Choose Annual',
    popular: false,
    color: 'purple',
    savings: '17% OFF'
  }
];

const testimonials = [
  {
    name: 'Rahul Sharma',
    role: 'Day Trader',
    content: 'TradeAI has completely transformed my trading. The AI insights are incredibly accurate and have helped me increase my success rate by 40%.',
    rating: 5,
    avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop'
  },
  {
    name: 'Priya Patel',
    role: 'Long-term Investor',
    content: 'The portfolio analytics and sector insights are phenomenal. It\'s like having a personal investment advisor available 24/7.',
    rating: 5,
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop'
  }
];

export default function Subscription() {
  const { user } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [isAnnual, setIsAnnual] = useState(false);

  const handleUpgrade = (planName: string) => {
    setSelectedPlan(planName);
    // In a real app, this would integrate with payment gateway
    alert(`Redirecting to payment for ${planName} plan...`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="flex items-center justify-center mb-4">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-full p-3">
            <Crown className="h-8 w-8 text-white" />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Supercharge Your Trading
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Choose the perfect plan to unlock the full power of AI-driven trading insights
        </p>
      </div>

      {/* Billing Toggle */}
      <div className="flex items-center justify-center mb-8">
        <div className="bg-gray-100 dark:bg-gray-700 p-1 rounded-lg flex items-center">
          <button
            onClick={() => setIsAnnual(false)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              !isAnnual 
                ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm' 
                : 'text-gray-600 dark:text-gray-400'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setIsAnnual(true)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              isAnnual 
                ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm' 
                : 'text-gray-600 dark:text-gray-400'
            }`}
          >
            Annual
            <span className="ml-1 text-xs bg-green-100 text-green-800 px-1.5 py-0.5 rounded">
              Save 17%
            </span>
          </button>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {plans.map((plan) => {
          const isCurrentPlan = user?.subscription === plan.name.toLowerCase();
          const shouldShow = plan.name === 'Premium Annual' ? isAnnual : !isAnnual || plan.name === 'Free';
          
          if (!shouldShow && plan.name !== 'Free') return null;

          return (
            <div
              key={plan.name}
              className={`relative bg-white dark:bg-gray-800 rounded-2xl shadow-sm border-2 transition-all hover:shadow-lg ${
                plan.popular 
                  ? 'border-blue-500 dark:border-blue-400' 
                  : 'border-gray-200 dark:border-gray-700'
              } ${isCurrentPlan ? 'ring-2 ring-green-500' : ''}`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </div>
                </div>
              )}
              {plan.savings && (
                <div className="absolute -top-4 right-4">
                  <div className="bg-green-600 text-white px-3 py-1 rounded-full text-xs font-medium">
                    {plan.savings}
                  </div>
                </div>
              )}

              <div className="p-8">
                {/* Header */}
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    {plan.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {plan.description}
                  </p>
                </div>

                {/* Pricing */}
                <div className="text-center mb-8">
                  <div className="flex items-baseline justify-center">
                    <span className="text-4xl font-bold text-gray-900 dark:text-white">
                      ₹{plan.price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-gray-600 dark:text-gray-400 ml-2">
                      /{plan.period}
                    </span>
                  </div>
                  {plan.originalPrice && plan.originalPrice > plan.price && (
                    <div className="mt-1">
                      <span className="text-lg text-gray-500 line-through">
                        ₹{plan.originalPrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                  {plan.monthlyPrice && (
                    <div className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                      Only ₹{plan.monthlyPrice}/month
                    </div>
                  )}
                </div>

                {/* Features */}
                <div className="mb-8">
                  <ul className="space-y-3">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center">
                        <Check className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-gray-700 dark:text-gray-300 text-sm">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CTA Button */}
                <button
                  onClick={() => handleUpgrade(plan.name)}
                  disabled={isCurrentPlan}
                  className={`w-full py-3 px-4 rounded-lg font-semibold transition-colors ${
                    isCurrentPlan
                      ? 'bg-green-100 text-green-800 cursor-not-allowed'
                      : plan.popular
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-white'
                  }`}
                >
                  {isCurrentPlan ? 'Current Plan' : plan.buttonText}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Feature Comparison */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-16">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white text-center">
            Feature Comparison
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-4 px-6 text-gray-900 dark:text-white font-semibold">
                  Features
                </th>
                <th className="text-center py-4 px-6 text-gray-900 dark:text-white font-semibold">
                  Free
                </th>
                <th className="text-center py-4 px-6 text-gray-900 dark:text-white font-semibold">
                  Premium
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                { feature: 'AI Insights per day', free: '5', premium: 'Unlimited' },
                { feature: 'Real-time data', free: false, premium: true },
                { feature: 'Advanced charts', free: false, premium: true },
                { feature: 'Telegram bot', free: false, premium: true },
                { feature: 'Portfolio export', free: false, premium: true },
                { feature: 'Priority support', free: false, premium: true }
              ].map((row, index) => (
                <tr key={index} className="border-b border-gray-200 dark:border-gray-700">
                  <td className="py-4 px-6 text-gray-700 dark:text-gray-300">
                    {row.feature}
                  </td>
                  <td className="text-center py-4 px-6">
                    {typeof row.free === 'boolean' ? (
                      row.free ? (
                        <Check className="h-5 w-5 text-green-500 mx-auto" />
                      ) : (
                        <X className="h-5 w-5 text-red-500 mx-auto" />
                      )
                    ) : (
                      <span className="text-gray-900 dark:text-white font-medium">{row.free}</span>
                    )}
                  </td>
                  <td className="text-center py-4 px-6">
                    {typeof row.premium === 'boolean' ? (
                      row.premium ? (
                        <Check className="h-5 w-5 text-green-500 mx-auto" />
                      ) : (
                        <X className="h-5 w-5 text-red-500 mx-auto" />
                      )
                    ) : (
                      <span className="text-gray-900 dark:text-white font-medium">{row.premium}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {[
          {
            icon: Zap,
            title: 'Lightning Fast',
            description: 'Get AI insights in seconds, not minutes'
          },
          {
            icon: TrendingUp,
            title: 'Proven Results',
            description: 'Average 30% improvement in trading accuracy'
          },
          {
            icon: Shield,
            title: 'Secure & Safe',
            description: 'Bank-grade security for your data'
          },
          {
            icon: Users,
            title: 'Community',
            description: 'Join 10,000+ successful traders'
          }
        ].map((benefit, index) => {
          const Icon = benefit.icon;
          return (
            <div key={index} className="text-center p-6">
              <div className="bg-blue-100 dark:bg-blue-900/30 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Icon className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {benefit.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                {benefit.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Testimonials */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl p-8 mb-16">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white text-center mb-8">
          What Our Users Say
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
              <div className="flex items-center mb-4">
                <img
                  src={testimonial.avatar}
                  alt={testimonial.name}
                  className="w-12 h-12 rounded-full object-cover mr-4"
                />
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white">
                    {testimonial.name}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {testimonial.role}
                  </p>
                </div>
              </div>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                "{testimonial.content}"
              </p>
              <div className="flex items-center">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <div key={i} className="text-yellow-400 text-lg">★</div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          Frequently Asked Questions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {[
            {
              question: 'Can I cancel anytime?',
              answer: 'Yes, you can cancel your subscription at any time. No hidden fees or cancellation charges.'
            },
            {
              question: 'Is there a free trial?',
              answer: 'We offer a generous free plan with limited features. You can upgrade anytime to unlock full access.'
            },
            {
              question: 'How accurate are the AI insights?',
              answer: 'Our AI has an average accuracy rate of 87% based on historical data and user feedback.'
            },
            {
              question: 'Do you support UPI payments?',
              answer: 'Yes, we accept all major payment methods including UPI, cards, and net banking.'
            }
          ].map((faq, index) => (
            <div key={index} className="text-left">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                {faq.question}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}