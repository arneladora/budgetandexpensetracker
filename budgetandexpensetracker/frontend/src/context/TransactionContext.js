import React, { createContext, useState, useContext } from 'react';
import { transactionAPI } from '../utils/api';

const TransactionContext = createContext();

export const TransactionProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTransactions = async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await transactionAPI.getAll(filters);
      setTransactions(response.data.data);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch transactions');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const addTransaction = async (data) => {
    try {
      setError(null);
      const response = await transactionAPI.add(data);
      setTransactions([response.data.data, ...transactions]);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add transaction');
      throw err;
    }
  };

  const updateTransaction = async (id, data) => {
    try {
      setError(null);
      const response = await transactionAPI.update(id, data);
      setTransactions(
        transactions.map(t => (t._id === id ? response.data.data : t))
      );
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update transaction');
      throw err;
    }
  };

  const deleteTransaction = async (id) => {
    try {
      setError(null);
      await transactionAPI.delete(id);
      setTransactions(transactions.filter(t => t._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete transaction');
      throw err;
    }
  };

  const getSummary = async (filters = {}) => {
    try {
      setError(null);
      const response = await transactionAPI.getSummary(filters);
      return response.data.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to get summary');
      throw err;
    }
  };

  const value = {
    transactions,
    loading,
    error,
    fetchTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getSummary
  };

  return (
    <TransactionContext.Provider value={value}>
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransactions = () => {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error('useTransactions must be used within TransactionProvider');
  }
  return context;
};
