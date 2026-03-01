import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { FiTrendingDown, FiTrendingUp, FiZap, FiAward, FiAlertCircle } from 'react-icons/fi';
import { aiAPI } from '../utils/api';

const Analytics = () => {
  const [analysisData, setAnalysisData] = useState(null);
  const [predictionData, setPredictionData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().substring(0, 7));

  useEffect(() => {
    loadAnalytics();
  }, [selectedMonth]);

  const loadAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const [year, month] = selectedMonth.split('-');
      
      // Get spending patterns
      const analysisRes = await aiAPI.analyzePatterns({ month, year });
      setAnalysisData(analysisRes.data.data);

      // Get predictions
      const predictionRes = await aiAPI.predict({ months: 3 });
      setPredictionData(predictionRes.data.data);

      // Get recommendations
      const recRes = await aiAPI.getRecommendations({ month, year });
      setRecommendations(recRes.data.data);
    } catch (error) {
      console.error('Failed to load analytics:', error);
      setError('Failed to load analytics. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#14b8a6'];

  const StatCard = ({ title, value, icon: Icon, color = 'blue', subtitle }) => (
    <div className={`bg-${color}-50 border-l-4 border-${color}-500 p-4 md:p-6 rounded-lg hover:shadow-md transition`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-600 text-xs md:text-sm font-semibold mb-1">{title}</p>
          <p className="text-2xl md:text-3xl font-bold text-{color}-600">{value}</p>
          {subtitle && <p className="text-xs text-gray-600 mt-2">{subtitle}</p>}
        </div>
        {Icon && <Icon className={`text-${color}-400 text-3xl flex-shrink-0`} />}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin text-blue-600 text-4xl mb-4">⟳</div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Header and Month Selector */}
      <div className="sticky top-16 z-30 bg-white px-3 md:px-6 py-4 border-b border-gray-200 shadow-sm">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">Analytics & Insights</h1>
        <div className="flex items-center gap-2">
          <label className="text-gray-700 font-semibold text-sm whitespace-nowrap">Month:</label>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition text-sm md:text-base"
          />
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mx-3 md:mx-6 mt-4 bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg flex items-start gap-3">
          <FiAlertCircle className="flex-shrink-0 mt-0.5" size={20} />
          <p>{error}</p>
        </div>
      )}

      <div className="px-3 md:px-6 py-6 space-y-6">
        {/* Statistics Cards */}
        {analysisData && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
            <StatCard
              title="Daily Avg Spending"
              value={`$${analysisData.spendingPatterns.averageDailySpending.toFixed(2)}`}
              icon={FiZap}
              color="blue"
            />
            <StatCard
              title="Spending Trend"
              value={analysisData.spendingPatterns.spendingTrend.charAt(0).toUpperCase() + analysisData.spendingPatterns.spendingTrend.slice(1)}
              icon={analysisData.spendingPatterns.spendingTrend === 'increasing' ? FiTrendingUp : FiTrendingDown}
              color={analysisData.spendingPatterns.spendingTrend === 'increasing' ? 'red' : 'green'}
            />
            <StatCard
              title="Spending Volatility"
              value={analysisData.spendingPatterns.volatility.toFixed(2)}
              icon={FiAward}
              color="purple"
            />
          </div>
        )}

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Spending by Category */}
          {analysisData && analysisData.spendingPatterns.topCategories.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition">
              <div className="p-4 md:p-6 border-b border-gray-200">
                <h2 className="text-lg md:text-xl font-bold text-gray-800">Spending by Category</h2>
              </div>
              <div className="p-4 flex justify-center">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={analysisData.spendingPatterns.topCategories}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ category, percentage }) => `${category}: ${percentage}%`}
                      outerRadius={70}
                      fill="#8884d8"
                      dataKey="amount"
                    >
                      {analysisData.spendingPatterns.topCategories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Monthly Prediction */}
          {predictionData && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition">
              <div className="p-4 md:p-6 border-b border-gray-200">
                <h2 className="text-lg md:text-xl font-bold text-gray-800">Spending Prediction</h2>
              </div>
              <div className="p-4 md:p-6 space-y-4">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
                  <p className="text-gray-600 text-sm font-medium">Next Month Predicted</p>
                  <p className="text-3xl md:text-4xl font-bold text-blue-600 mt-2">
                    ${predictionData.predictedTotalSpending.toFixed(2)}
                  </p>
                  <p className="text-xs text-gray-600 mt-2">
                    Confidence: <strong>{(predictionData.confidence * 100).toFixed(0)}%</strong>
                  </p>
                </div>

                {predictionData.historicalData.length > 0 && (
                  <div className="mt-6">
                    <p className="font-bold text-sm mb-3 text-gray-800">Historical Trend</p>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={predictionData.historicalData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="month" style={{ fontSize: '12px' }} />
                        <YAxis style={{ fontSize: '12px' }} />
                        <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                        <Line
                          type="monotone"
                          dataKey="total"
                          stroke="#3b82f6"
                          strokeWidth={2}
                          dot={{ fill: '#3b82f6', r: 4 }}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Category Forecast */}
        {predictionData && predictionData.forecastedByCategory.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition">
            <div className="p-4 md:p-6 border-b border-gray-200">
              <h2 className="text-lg md:text-xl font-bold text-gray-800">Forecasted by Category</h2>
            </div>
            <div className="p-4 overflow-x-auto">
              <ResponsiveContainer width={Math.max(400, window.innerWidth - 48)} height={300}>
                <BarChart data={predictionData.forecastedByCategory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="category" angle={-45} textAnchor="end" height={100} style={{ fontSize: '12px' }} />
                  <YAxis style={{ fontSize: '12px' }} />
                  <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                  <Bar dataKey="predicted" fill="#10b981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 md:p-6 border-b border-gray-200">
              <h2 className="text-lg md:text-xl font-bold text-gray-800 flex items-center gap-2">
                <FiAward className="text-yellow-600" />
                AI Recommendations
              </h2>
            </div>
            <div className="p-4 md:p-6 space-y-4">
              {recommendations.map((rec, idx) => {
                const priorityColors = {
                  high: 'bg-red-50 border-red-500 text-red-700',
                  medium: 'bg-yellow-50 border-yellow-500 text-yellow-700',
                  low: 'bg-blue-50 border-blue-500 text-blue-700'
                };
                const priorityBadge = {
                  high: 'bg-red-200 text-red-800',
                  medium: 'bg-yellow-200 text-yellow-800',
                  low: 'bg-blue-200 text-blue-800'
                };

                return (
                  <div
                    key={idx}
                    className={`border-l-4 p-4 rounded-lg ${priorityColors[rec.priority]}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-gray-800 text-sm md:text-base">
                        {rec.type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </h3>
                      <span className={`text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap ml-2 ${priorityBadge[rec.priority]}`}>
                        {rec.priority.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-gray-700 text-sm mb-3">{rec.reasoning}</p>
                    {rec.potentialSavings > 0 && (
                      <p className="text-green-600 font-bold text-sm flex items-center gap-2">
                        <span>💰</span> Potential Savings: ${rec.potentialSavings.toFixed(2)}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty State */}
        {recommendations.length === 0 && !analysisData && (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No data available for this period</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;
