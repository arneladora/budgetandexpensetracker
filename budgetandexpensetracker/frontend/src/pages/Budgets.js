import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiTrash2, FiPlus, FiAlertTriangle, FiCheckCircle } from 'react-icons/fi';
import { useBudgets } from '../context/BudgetContext';

const Budgets = () => {
  const { budgets, fetchBudgets, deleteBudget } = useBudgets();
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().substring(0, 7));
  const [budgetStatus, setBudgetStatus] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadBudgets();
  }, [selectedMonth]);

  const loadBudgets = async () => {
    setLoading(true);
    const [year, month] = selectedMonth.split('-');
    await fetchBudgets({ month, year });
    setLoading(false);
  };

  useEffect(() => {
    // Calculate status
    const status = budgets.map(b => {
      const percentage = (b.spent / b.limit) * 100;
      return {
        ...b,
        percentage: parseFloat(percentage.toFixed(2)),
        remaining: b.limit - b.spent,
        status: percentage >= 100 ? 'exceeded' : percentage >= (b.alertThreshold || 80) ? 'warning' : 'ok'
      };
    });
    setBudgetStatus(status.sort((a, b) => b.percentage - a.percentage));
  }, [budgets]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure? This budget will be permanently deleted.')) {
      await deleteBudget(id);
    }
  };

  const totalBudget = budgetStatus.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = budgetStatus.reduce((sum, b) => sum + b.spent, 0);
  const overallPercentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  const getStatusColor = (status) => {
    switch (status) {
      case 'exceeded':
        return { bg: 'bg-red-50', border: 'border-red-500', text: 'text-red-700', progress: 'bg-red-500', icon: 'text-red-500' };
      case 'warning':
        return { bg: 'bg-yellow-50', border: 'border-yellow-500', text: 'text-yellow-700', progress: 'bg-yellow-500', icon: 'text-yellow-500' };
      case 'ok':
        return { bg: 'bg-green-50', border: 'border-green-500', text: 'text-green-700', progress: 'bg-green-500', icon: 'text-green-500' };
      default:
        return { bg: 'bg-gray-50', border: 'border-gray-500', text: 'text-gray-700', progress: 'bg-gray-500', icon: 'text-gray-500' };
    }
  };

  const getStatusIcon = (status) => {
    return status === 'exceeded' || status === 'warning' ? <FiAlertTriangle /> : <FiCheckCircle />;
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Header */}
      <div className="sticky top-16 z-30 bg-white px-3 md:px-6 py-4 border-b border-gray-200 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Budgets</h1>
          <Link
            to="/budgets/set"
            className="flex items-center gap-2 bg-blue-600 text-white px-3 md:px-4 py-2 rounded-lg hover:bg-blue-700 transition transform active:scale-95"
          >
            <FiPlus size={20} />
            <span className="hidden sm:inline">New</span>
          </Link>
        </div>

        {/* Month Selector */}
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

      {/* Content */}
      <div className="px-3 md:px-6 py-6">
        {loading && (
          <div className="text-center py-8 text-gray-600">
            <div className="inline-block animate-spin text-blue-600 text-3xl">⟳</div>
            <p className="mt-2">Loading budgets...</p>
          </div>
        )}

        {!loading && budgetStatus.length === 0 ? (
          <div className="max-w-md mx-auto">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
              <div className="text-5xl mb-4">💰</div>
              <p className="text-gray-600 mb-4 text-lg font-medium">No budgets set for this month</p>
              <p className="text-gray-500 text-sm mb-6">Create your first budget to start tracking expenses by category</p>
              <Link
                to="/budgets/set"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-lg hover:shadow-lg transition font-medium"
              >
                <FiPlus /> Create Budget
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Overall Summary */}
            <div className="max-w-4xl mx-auto mb-8 bg-white rounded-lg shadow-sm border border-gray-200 p-4 md:p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Overall Summary</h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Budget:</span>
                  <span className="font-bold text-lg text-blue-600">${totalBudget.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Spent:</span>
                  <span className="font-bold text-lg text-orange-600">${totalSpent.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Remaining:</span>
                  <span className={`font-bold text-lg ${totalBudget - totalSpent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ${(totalBudget - totalSpent).toFixed(2)}
                  </span>
                </div>
                <div className="mt-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-semibold text-gray-700">Progress</span>
                    <span className="text-sm font-bold text-gray-700">{overallPercentage.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className={`h-3 rounded-full transition-all duration-500 ${
                        overallPercentage >= 100 ? 'bg-red-500' :
                        overallPercentage >= 80 ? 'bg-yellow-500' :
                        'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(overallPercentage, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Budgets Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {budgetStatus.map(budget => {
                const colors = getStatusColor(budget.status);
                return (
                  <div
                    key={budget._id}
                    className={`${colors.bg} border-l-4 ${colors.border} rounded-lg shadow-sm hover:shadow-md transition p-4 md:p-6`}
                  >
                    {/* Header */}
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg md:text-xl font-bold text-gray-800">{budget.category}</h3>
                        <p className="text-xs md:text-sm text-gray-600 mt-1">
                          {new Date(selectedMonth + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDelete(budget._id)}
                        className={`p-2 ${colors.text} hover:bg-white rounded-lg transition transform hover:scale-110 active:scale-95`}
                        title="Delete budget"
                      >
                        <FiTrash2 size={18} />
                      </button>
                    </div>

                    {/* Amount Info */}
                    <div className="mb-4 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-semibold text-gray-700">Spent:</span>
                        <span className="font-bold text-orange-600">${budget.spent.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-semibold text-gray-700">Limit:</span>
                        <span className="font-bold text-blue-600">${budget.limit.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between mb-2">
                        <span className="text-xs font-semibold text-gray-600">Progress</span>
                        <span className={`text-xs font-bold ${colors.text}`}>{budget.percentage}%</span>
                      </div>
                      <div className="w-full bg-gray-300 rounded-full h-3 overflow-hidden">
                        <div
                          className={`h-3 rounded-full transition-all duration-500 ${colors.progress}`}
                          style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                        />
                      </div>
                    </div>

                    {/* Status */}
                    <div className={`flex items-center gap-2 ${colors.text} text-sm font-semibold`}>
                      {getStatusIcon(budget.status)}
                      <span>
                        {budget.status === 'exceeded' && `Over by $${Math.abs(budget.remaining).toFixed(2)}`}
                        {budget.status === 'warning' && `${Math.abs(budget.remaining).toFixed(2)} remaining`}
                        {budget.status === 'ok' && `$${budget.remaining.toFixed(2)} remaining`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Budgets;
