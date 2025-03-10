import React from 'react';
import StatusIndicator from './StatusIndicator';

const Header = () => {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="container-responsive">
        <div className="flex items-center justify-between h-16">
          {/* Logo and title */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-red-600 rounded-md flex items-center justify-center">
                <span className="text-white font-bold text-sm">ASX</span>
              </div>
              <h1 className="ml-3 text-xl font-semibold text-gray-900">
                Analytics Dashboard
              </h1>
            </div>
          </div>

          {/* Navigation and status */}
          <div className="flex items-center space-x-6">
            <nav className="hidden md:flex items-center space-x-6">
              <a href="#dashboard" className="text-gray-700 hover:text-blue-600 transition-colors">
                Dashboard
              </a>
              <a href="#stocks" className="text-gray-700 hover:text-blue-600 transition-colors">
                Stocks
              </a>
              <a href="#economic" className="text-gray-700 hover:text-blue-600 transition-colors">
                Economic
              </a>
            </nav>
            <StatusIndicator />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;