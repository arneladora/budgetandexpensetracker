import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiLogOut, FiUser, FiMenu, FiX } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    logout();
    setShowMenu(false);
  };

  return (
    <header className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md sticky top-0 z-40">
      <div className="px-4 md:px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-2xl">💰</span>
          <h1 className="text-xl md:text-2xl font-bold hidden sm:block">Budget Tracker</h1>
        </div>
        
        <div className="flex items-center gap-2 md:gap-4">
          <span className="text-sm md:text-base max-w-xs md:max-w-none truncate">
            Welcome, <strong>{user?.firstName}</strong>
          </span>
          
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition transform hover:scale-110"
              aria-label="Menu"
            >
              {showMenu ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
            
            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white text-gray-800 rounded-lg shadow-xl animate-in fade-in slide-in-from-top-2 origin-top-right">
                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-4 py-3 hover:bg-blue-50 transition border-b"
                  onClick={() => setShowMenu(false)}
                >
                  <FiUser size={18} /> Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-3 hover:bg-red-50 text-red-600 transition text-left"
                >
                  <FiLogOut size={18} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
