import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2, FiTrash2, FiPlus, FiFilter } from 'react-icons/fi';
import { useTransactions } from '../context/TransactionContext';

const Transactions = () => {
  const { transactions, fetchTransactions, deleteTransaction } = useTransactions();
  const [filters, setFilters] = useState({
    type: '',
    category: '',
    startDate: '',
    endDate: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTransactions();
  }, [filters]);

  const loadTransactions = async () => {
    setLoading(true);
    const params = {};
    if (filters.type) params.type = filters.type;
    if (filters.category) params.category = filters.category;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    
    await fetchTransactions(params);
    setLoading(false);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      await deleteTransaction(id);
    }
  };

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

  const hasActiveFilters = Object.values(filters).some(f => f !== '');

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Header */}
      <div className="sticky top-16 z-30 bg-white px-3 md:px-6 py-4 border-b border-gray-200 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Transactions</h1>
          <Link
            to="/transactions/add"
            className="flex items-center gap-2 bg-blue-600 text-white px-3 md:px-4 py-2 rounded-lg hover:bg-blue-700 transition transform active:scale-95"
          >
            <FiPlus size={20} />
            <span className="hidden sm:inline">Add</span>
          </Link>
        </div>

        {/* Filter Toggle Button */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 text-blue-600 text-sm font-medium hover:text-blue-700 transition"
        >
          <FiFilter size={18} />
          Filters {hasActiveFilters && '(Active)'}
        </button>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white mx-3 md:mx-6 mt-4 rounded-lg shadow-sm p-4 border border-gray-200 animate-in slide-in-from-top">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-gray-700 font-semibold text-sm mb-2">Type</label>
              <select
                name="type"
                value={filters.type}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold text-sm mb-2">Category</label>
              <select
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold text-sm mb-2">Start Date</label>
              <input
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold text-sm mb-2">End Date</label>
              <input
                type="date"
                name="endDate"
                value={filters.endDate}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {hasActiveFilters && (
            <button
              onClick={() => setFilters({ type: '', category: '', startDate: '', endDate: '' })}
              className="mt-4 text-sm text-gray-600 hover:text-gray-800 underline"
            >
              Clear Filters
            </button>
          )}
        </div>
      )}

      {/* Transactions List */}
      <div className="px-3 md:px-6 mt-6">
        {loading && (
          <div className="text-center py-8 text-gray-600">
            <div className="inline-block animate-spin text-blue-600 text-3xl">⟳</div>
            <p className="mt-2">Loading transactions...</p>
          </div>
        )}

        {!loading && transactions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg mb-4">No transactions found</p>
            <Link
              to="/transactions/add"
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
            >
              <FiPlus /> Add First Transaction
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-100 to-gray-50">
                  <tr>
                    <th className="px-4 lg:px-6 py-4 text-left text-gray-700 font-bold text-sm">Date</th>
                    <th className="px-4 lg:px-6 py-4 text-left text-gray-700 font-bold text-sm">Description</th>
                    <th className="px-4 lg:px-6 py-4 text-left text-gray-700 font-bold text-sm">Category</th>
                    <th className="px-4 lg:px-6 py-4 text-left text-gray-700 font-bold text-sm">Type</th>
                    <th className="px-4 lg:px-6 py-4 text-right text-gray-700 font-bold text-sm">Amount</th>
                    <th className="px-4 lg:px-6 py-4 text-center text-gray-700 font-bold text-sm">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {transactions.map(t => (
                    <tr key={t._id} className="hover:bg-gray-50 transition">
                      <td className="px-4 lg:px-6 py-4 text-sm text-gray-700">
                        {new Date(t.date).toLocaleDateString()}
                      </td>
                      <td className="px-4 lg:px-6 py-4 text-sm text-gray-700 truncate max-w-xs">
                        {t.description || '-'}
                      </td>
                      <td className="px-4 lg:px-6 py-4 text-sm">
                        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-medium">
                          {t.category}
                        </span>
                      </td>
                      <td className="px-4 lg:px-6 py-4 text-sm">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${t.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {t.type.charAt(0).toUpperCase() + t.type.slice(1)}
                        </span>
                      </td>
                      <td className="px-4 lg:px-6 py-4 text-right text-sm font-bold">
                        <span className={t.type === 'income' ? 'text-green-600' : 'text-red-600'}>
                          {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-4 lg:px-6 py-4 text-center">
                        <button
                          onClick={() => handleDelete(t._id)}
                          className="text-red-600 hover:text-red-800 hover:bg-red-50 p-2 rounded transition"
                          title="Delete transaction"
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-3">
              {transactions.map(t => (
                <div
                  key={t._id}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-800 text-sm">
                        {t.description || t.category}
                      </h3>
                      <p className="text-xs text-gray-600 mt-1">{t.category}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-bold flex-shrink-0 ml-2 ${t.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs text-gray-500 mb-3 pb-3 border-t border-gray-100 pt-3">
                    <span>{new Date(t.date).toLocaleDateString()}</span>
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      {t.type.charAt(0).toUpperCase() + t.type.slice(1)}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleDelete(t._id)}
                      className="flex-1 text-red-600 hover:bg-red-50 py-2 rounded font-medium text-sm transition"
                    >
                      <FiTrash2 className="inline mr-1" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Transactions;
