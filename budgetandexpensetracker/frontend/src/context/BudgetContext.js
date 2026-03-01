import React, { createContext, useState, useContext } from 'react';
import { budgetAPI } from '../utils/api';

const BudgetContext = createContext();

export const BudgetProvider = ({ children }) => {
  const [budgets, setbudgets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchBudgets = async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await budgetAPI.getAll(filters);
      setbudgets(response.data.data);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch budgets');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const setBudget = async (data) => {
    try {
      setError(null);
      const response = await budgetAPI.set(data);
      setbudgets([response.data.data, ...budgets]);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to set budget');
      throw err;
    }
  };

  const updateBudget = async (id, data) => {
    try {
      setError(null);
      const response = await budgetAPI.update(id, data);
      setbudgets(
        budgets.map(b => (b._id === id ? response.data.data : b))
      );
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update budget');
      throw err;
    }
  };

  const deleteBudget = async (id) => {
    try {
      setError(null);
      await budgetAPI.delete(id);
      setbudgets(budgets.filter(b => b._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete budget');
      throw err;
    }
  };

  const checkStatus = async (filters = {}) => {
    try {
      setError(null);
      const response = await budgetAPI.checkStatus(filters);
      return response.data.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to check budget status');
      throw err;
    }
  };

  const getAlerts = async () => {
    try {
      setError(null);
      const response = await budgetAPI.getAlerts();
      return response.data.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to get alerts');
      throw err;
    }
  };

  const value = {
    budgets,
    loading,
    error,
    fetchBudgets,
    setBudget,
    updateBudget,
    deleteBudget,
    checkStatus,
    getAlerts
  };

  return (
    <BudgetContext.Provider value={value}>
      {children}
    </BudgetContext.Provider>
  );
};

export const useBudgets = () => {
  const context = useContext(BudgetContext);
  if (!context) {
    throw new Error('useBudgets must be used within BudgetProvider');
  }
  return context;
};
