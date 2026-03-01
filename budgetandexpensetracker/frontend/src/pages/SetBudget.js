import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBudgets } from '../context/BudgetContext';

const SetBudget = () => {
  const navigate = useNavigate();
  const { setBudget } = useBudgets();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    category: '',
    limit: '',
    month: new Date().toISOString().substring(0, 7),
    alertThreshold: 80
  });

  const categories = [
    'Food & Dining',
    'Transportation',
    'Shopping',
    'Entertainment',
    'Utilities',
    'Healthcare',
    'Education',
    'Other'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: name === 'limit' || name === 'alertThreshold' ? parseFloat(value) : value 
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.category || !formData.limit) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    try {
      const [year, month] = formData.month.split('-');
      await setBudget({
        ...formData,
        month,
        year: parseInt(year)
      });
      navigate('/budgets');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to set budget');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow p-6">
        <h1 className="text-3xl font-bold mb-6">Set Budget</h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Category */}
          <div className="mb-4">
            <label className="block text-gray-700 font-bold mb-2">Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select a category</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Budget Limit */}
          <div className="mb-4">
            <label className="block text-gray-700 font-bold mb-2">Budget Limit ($)</label>
            <input
              type="number"
              name="limit"
              value={formData.limit}
              onChange={handleChange}
              step="0.01"
              placeholder="e.g., 500"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <p className="text-sm text-gray-600 mt-1">Maximum amount you want to spend in this category</p>
          </div>

          {/* Month */}
          <div className="mb-4">
            <label className="block text-gray-700 font-bold mb-2">Month</label>
            <input
              type="month"
              name="month"
              value={formData.month}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Alert Threshold */}
          <div className="mb-6">
            <label className="block text-gray-700 font-bold mb-2">Alert Threshold (%)</label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                name="alertThreshold"
                value={formData.alertThreshold}
                onChange={handleChange}
                min="0"
                max="100"
                step="5"
                className="flex-1"
              />
              <span className="text-lg font-bold text-blue-600 w-12">
                {formData.alertThreshold}%
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              You'll get alerted when you reach this percentage of your budget
            </p>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="font-bold text-blue-900 mb-2">Budget Summary</h3>
            <div className="text-sm text-blue-800">
              <p>Category: <strong>{formData.category || 'Not selected'}</strong></p>
              <p>Limit: <strong>${formData.limit || '0.00'}</strong></p>
              <p>Alert at: <strong>{formData.alertThreshold}%</strong> (${((formData.limit || 0) * formData.alertThreshold / 100).toFixed(2)})</p>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400"
            >
              {loading ? 'Setting...' : 'Set Budget'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/budgets')}
              className="flex-1 bg-gray-600 text-white font-bold py-2 rounded-lg hover:bg-gray-700 transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SetBudget;
