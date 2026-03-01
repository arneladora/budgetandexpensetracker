import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiHome, FiTrendingUp, FiDollarSign, FiPieChart, FiSettings, FiMenu, FiX } from 'react-icons/fi';

const Sidebar = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: FiHome },
    { path: '/transactions', label: 'Transactions', icon: FiTrendingUp },
    { path: '/budgets', label: 'Budgets', icon: FiDollarSign },
    { path: '/analytics', label: 'Analytics', icon: FiPieChart },
    { path: '/profile', label: 'Settings', icon: FiSettings }
  ];

  const handleNavClick = () => {
    setIsOpen(false);
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="hidden max-sm:fixed bottom-6 right-6 z-50 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition transform hover:scale-110"
        aria-label="Toggle menu"
      >
        {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
      </button>

      {/* Overlay for Mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 md:hidden z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed md:static top-0 left-0 h-screen w-64 bg-gradient-to-b from-blue-900 to-blue-800 text-white shadow-lg transition-transform duration-300 z-40 md:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="p-6 border-b border-blue-700">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">💰</h2>
            <button
              onClick={() => setIsOpen(false)}
              className="md:hidden hover:bg-blue-700 p-2 rounded-lg transition"
            >
              <FiX size={24} />
            </button>
          </div>
          <p className="text-sm text-blue-200 mt-2">BudgetApp</p>
        </div>

        <nav className="mt-8 space-y-2 px-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={handleNavClick}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition transform hover:scale-105 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-blue-100 hover:bg-blue-700'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
