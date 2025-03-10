import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-200 mt-8">
      <div className="container-responsive">
        <div className="py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-sm text-gray-600">
              <p>&copy; 2025 ASX Analytics Dashboard. Built for the Australian Stock Exchange.</p>
            </div>
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <span>Market Hours: 10:00 AM - 4:00 PM AEST</span>
              <span>•</span>
              <span>Real-time data delayed by up to 20 minutes</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;