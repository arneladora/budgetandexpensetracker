import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiTrendingUp, FiTrendingDown, FiAlertTriangle, FiRefreshCw } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTransactions } from '../context/TransactionContext';
import { useBudgets } from '../context/BudgetContext';

const SkeletonLoader = ({ className = '' }) => (
  <div className={`bg-gray-300 animate-pulse rounded ${className}`} />
);

const StatCard = ({ title, value, icon: Icon, color = 'blue', isLoading }) => {
  const colorClasses = {
    green: 'bg-green-50 border-green-500 text-green-600',
    red: 'bg-red-50 border-red-500 text-red-600',
    blue: 'bg-blue-50 border-blue-500 text-blue-600',
    purple: 'bg-purple-50 border-purple-500 text-purple-600'
  };

  return (
    <div className={`border-l-4 p-4 md:p-6 rounded-lg ${colorClasses[color]} transition transform hover:shadow-lg hover:scale-105`}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <h3 className="text-gray-600 text-xs md:text-sm font-medium">{title}</h3>
          {isLoading ? (
            <SkeletonLoader className="h-8 w-20 mt-2" />
          ) : (
            <p className="text-xl md:text-3xl font-bold mt-2">{value}</p>
          )}
        </div>
        {Icon && <Icon className="text-2xl md:text-4xl opacity-50" />}
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const { transactions, fetchTransactions } = useTransactions();
  const { budgets, fetchBudgets } = useBudgets();
  const [isLoading, setIsLoading] = useState(true);
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    byCategory: {}
  });
  const [alerts, setAlerts] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const currentDate = new Date();
      const month = (currentDate.getMonth() + 1).toString().padStart(2, '0');
      const year = currentDate.getFullYear();

      await fetchTransactions({ limit: 100 });
      await fetchBudgets({ month, year });
      
      // Calculate summary
      const income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      setSummary({
        totalIncome: income,
        totalExpense: expense,
        balance: income - expense,
        byCategory: {}
      });

      // Get budget alerts
      const budgetStatus = budgets.map(b => ({
        category: b.category,
        spent: b.spent,
        limit: b.limit,
        percentage: (b.spent / b.limit) * 100
      }));

      const warnings = budgetStatus.filter(b => b.percentage >= 80);
      setAlerts(warnings);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      setError('Failed to load dashboard. Please refresh.');
    } finally {
      setIsLoading(false);
    }
  };

  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-50 pt-4 px-3 md:p-6">
      {/* Error State */}
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center justify-between animate-in slide-in-from-top">
          <span>{error}</span>
          <button
            onClick={loadData}
            className="text-red-700 hover:text-red-900 ml-4 flex items-center gap-2"
          >
            <FiRefreshCw /> Retry
          </button>
        </div>
      )}

      {/* Dashboard Title */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-600 text-sm md:text-base mt-1">Welcome back, {user?.firstName}!</p>
      </div>

      {/* Stats Cards - Responsive Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mb-8">
        <StatCard
          title="Total Income"
          value={`$${summary.totalIncome.toFixed(2)}`}
          icon={FiTrendingUp}
          color="green"
          isLoading={isLoading}
        />
        <StatCard
          title="Total Expense"
          value={`$${summary.totalExpense.toFixed(2)}`}
          icon={FiTrendingDown}
          color="red"
          isLoading={isLoading}
        />
        <StatCard
          title="Balance"
          value={`$${summary.balance.toFixed(2)}`}
          icon={FiTrendingUp}
          color={summary.balance >= 0 ? 'blue' : 'red'}
          isLoading={isLoading}
        />
        <StatCard
          title="Monthly Budget"
          value={`$${user?.monthlyBudget?.toFixed(2) || '0.00'}`}
          icon={FiPlus}
          color="purple"
          isLoading={isLoading}
        />
      </div>

      {/* Alerts Section */}
      {alerts.length > 0 && (
        <div className="mb-8 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg animate-in slide-in-from-top">
          <div className="flex items-start gap-3">
            <FiAlertTriangle className="text-yellow-600 flex-shrink-0 mt-0.5" size={20} />
            <div className="flex-1">
              <h4 className="font-bold text-yellow-800 mb-2">Budget Alerts</h4>
              <div className="space-y-2">
                {alerts.map((alert, idx) => (
                  <div key={idx} className="text-yellow-700 text-sm">
                    <span className="font-semibold">{alert.category}</span>: {alert.percentage.toFixed(1)}% used
                    <div className="w-full bg-yellow-200 rounded-full h-2 mt-1 overflow-hidden">
                      <div
                        className="bg-yellow-600 h-full transition-all duration-300"
                        style={{ width: `${Math.min(alert.percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Recent Transactions */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition">
          <div className="p-4 md:p-6 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg md:text-xl font-bold text-gray-800">Recent Transactions</h2>
            <Link to="/transactions" className="text-blue-600 hover:text-blue-700 text-xs md:text-sm hover:underline font-medium">
              View All
            </Link>
          </div>
          <div className="divide-y max-h-96 overflow-y-auto">
            {isLoading ? (
              <>
                {[1, 2, 3].map(i => (
                  <div key={i} className="p-4 space-y-2">
                    <SkeletonLoader className="h-4 w-32" />
                    <SkeletonLoader className="h-3 w-20" />
                  </div>
                ))}
              </>
            ) : recentTransactions.length > 0 ? (
              recentTransactions.map((t) => (
                <div
                  key={t._id}
                  className="p-3 md:p-4 flex justify-between items-center hover:bg-gray-50 transition"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-sm md:text-base truncate">
                      {t.description || t.category}
                    </p>
                    <p className="text-xs md:text-sm text-gray-600">{t.category}</p>
                  </div>
                  <div className="text-right ml-2 flex-shrink-0">
                    <p className={`font-bold text-sm md:text-base ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                      {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-600">
                      {new Date(t.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-400">
                <p>No transactions yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-3">
          <h3 className="font-bold text-gray-800 px-1 md:text-lg">Actions</h3>
          <Link
            to="/transactions/add"
            className="flex items-center gap-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 rounded-lg hover:shadow-lg transition transform hover:scale-105 active:scale-95"
          >
            <FiPlus size={24} className="flex-shrink-0" />
            <div className="text-left min-w-0">
              <h3 className="font-bold text-sm md:text-base">Add Transaction</h3>
              <p className="text-xs opacity-90 truncate">Record income/expense</p>
            </div>
          </Link>

          <Link
            to="/budgets/set"
            className="flex items-center gap-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white p-4 rounded-lg hover:shadow-lg transition transform hover:scale-105 active:scale-95"
          >
            <FiPlus size={24} className="flex-shrink-0" />
            <div className="text-left min-w-0">
              <h3 className="font-bold text-sm md:text-base">Set Budget</h3>
              <p className="text-xs opacity-90 truncate">Manage budgets</p>
            </div>
          </Link>

          <Link
            to="/analytics"
            className="flex items-center gap-3 bg-gradient-to-r from-green-600 to-green-700 text-white p-4 rounded-lg hover:shadow-lg transition transform hover:scale-105 active:scale-95"
          >
            <FiPlus size={24} className="flex-shrink-0" />
            <div className="text-left min-w-0">
              <h3 className="font-bold text-sm md:text-base">View Analytics</h3>
              <p className="text-xs opacity-90 truncate">AI insights</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
