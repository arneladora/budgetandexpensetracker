import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiCheck, FiX, FiAward } from 'react-icons/fi';
import { useTransactions } from '../context/TransactionContext';
import { aiAPI } from '../utils/api';

const AddTransaction = () => {
  const navigate = useNavigate();
  const { addTransaction } = useTransactions();
  const [loading, setLoading] = useState(false);
  const [suggestingCategory, setSuggestingCategory] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [suggestedCategory, setSuggestedCategory] = useState(null);
  
  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    category: '',
    description: '',
    paymentMethod: 'cash',
    date: new Date().toISOString().split('T')[0],
    recurringPattern: 'none',
    tags: ''
  });

  const categories = [
    'Food & Dining',
    'Transportation',
    'Shopping',
    'Entertainment',
    'Utilities',
    'Healthcare',
    'Education',
    'Salary',
    'Other'
  ];

  const paymentMethods = [
    { value: 'cash', label: 'Cash' },
    { value: 'credit_card', label: 'Credit Card' },
    { value: 'debit_card', label: 'Debit Card' },
    { value: 'bank_transfer', label: 'Bank Transfer' },
    { value: 'digital_wallet', label: 'Digital Wallet' },
    { value: 'other', label: 'Other' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSuggestCategory = async () => {
    if (!formData.description.trim()) {
      setError('Please enter a description first');
      return;
    }

    try {
      setSuggestingCategory(true);
      const response = await aiAPI.categorize(formData.description);
      const suggested = response.data.data.suggestedCategory;
      setSuggestedCategory(suggested);
      setFormData(prev => ({ ...prev, category: suggested }));
      setSuccess(`✓ AI suggested: ${suggested}`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to suggest category. Please select manually.');
    } finally {
      setSuggestingCategory(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!formData.amount || !formData.category) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    if (parseFloat(formData.amount) <= 0) {
      setError('Amount must be greater than 0');
      setLoading(false);
      return;
    }

    try {
      await addTransaction({
        ...formData,
        amount: parseFloat(formData.amount),
        tags: formData.tags.split(',').map(t => t.trim()).filter(t => t)
      });
      setSuccess('Transaction added successfully!');
      setTimeout(() => navigate('/transactions'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-8 pt-4">
      {/* Header with Back Button */}
      <div className="sticky top-16 z-30 bg-white px-3 md:px-6 py-4 border-b border-gray-200 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/transactions')}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
            aria-label="Go back"
          >
            <FiArrowLeft size={24} className="text-gray-700" />
          </button>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Add Transaction</h1>
        </div>
      </div>

      {/* Form Container */}
      <div className="px-3 md:px-6 py-6">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm border border-gray-200 p-4 md:p-8">
          
          {/* Error Alert */}
          {error && (
            <div className="mb-4 bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg flex items-start gap-3 animate-in slide-in-from-top">
              <FiX className="flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Error</p>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          )}

          {/* Success Alert */}
          {success && (
            <div className="mb-4 bg-green-50 border-l-4 border-green-500 text-green-700 px-4 py-3 rounded-lg flex items-start gap-3 animate-in slide-in-from-top">
              <FiCheck className="flex-shrink-0 mt-0.5" />
              <p className="text-sm font-medium">{success}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Transaction Type */}
            <div>
              <label className="block text-gray-700 font-bold mb-3">Transaction Type</label>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {['income', 'expense'].map(type => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleChange({ target: { name: 'type', value: type } })}
                    className={`py-3 px-4 rounded-lg font-semibold transition transform active:scale-95 ${
                      formData.type === type
                        ? type === 'income'
                          ? 'bg-green-600 text-white shadow-md'
                          : 'bg-red-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Amount - Large Input for Mobile */}
            <div>
              <label className="block text-gray-700 font-bold mb-3">Amount ($)</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-600 text-lg font-semibold">$</span>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  step="0.01"
                  placeholder="0.00"
                  className="w-full pl-7 pr-4 py-3 md:py-4 text-lg md:text-xl font-semibold border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition"
                  required
                />
              </div>
            </div>

            {/* Description with AI Suggestion */}
            <div>
              <label className="block text-gray-700 font-bold mb-3">Description</label>
              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="e.g., Pizza dinner at Mario's"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition"
              />
              <button
                type="button"
                onClick={handleSuggestCategory}
                disabled={suggestingCategory || !formData.description}
                className="mt-3 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:shadow-md transition flex items-center gap-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiAward size={18} />
                {suggestingCategory ? 'Analyzing...' : 'AI Suggest Category'}
              </button>
              {suggestedCategory && (
                <p className="text-sm text-green-600 mt-2 flex items-center gap-2">
                  <FiCheck /> Suggested: <strong>{suggestedCategory}</strong>
                </p>
              )}
            </div>

            {/* Category */}
            <div>
              <label className="block text-gray-700 font-bold mb-3">Category <span className="text-red-500">*</span></label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition text-gray-700 font-medium"
                required
              >
                <option value="">Select a category</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-gray-700 font-bold mb-3">Payment Method</label>
              <select
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition text-gray-700 font-medium"
              >
                {paymentMethods.map(method => (
                  <option key={method.value} value={method.value}>{method.label}</option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div>
              <label className="block text-gray-700 font-bold mb-3">Date</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition font-medium"
                required
              />
            </div>

            {/* Recurring Pattern */}
            <div>
              <label className="block text-gray-700 font-bold mb-3">Recurring Pattern</label>
              <select
                name="recurringPattern"
                value={formData.recurringPattern}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition text-gray-700 font-medium"
              >
                <option value="none">One-time</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-gray-700 font-bold mb-3">Tags (comma-separated, optional)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                placeholder="e.g., dining, restaurant, lunch"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition"
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-3 md:py-4 rounded-lg hover:shadow-lg transition transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="animate-spin">⟳</span> Adding...
                  </>
                ) : (
                  <>
                    <FiCheck /> Add Transaction
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate('/transactions')}
                className="flex-1 bg-gray-200 text-gray-700 font-bold py-3 md:py-4 rounded-lg hover:bg-gray-300 transition transform active:scale-95 flex items-center justify-center gap-2"
              >
                <FiX /> Cancel
              </button>
            </div>
          </form>
        </div>

        {/* Helpful Tips */}
        <div className="max-w-2xl mx-auto mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
          <p className="font-semibold mb-2">💡 Tips:</p>
          <ul className="space-y-1 list-disc list-inside">
            <li>Use AI to automatically categorize transactions</li>
            <li>Set recurring transactions to save time</li>
            <li>Add tags to easily find related transactions</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AddTransaction;
