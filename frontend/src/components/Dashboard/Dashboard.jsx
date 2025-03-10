import React, { useState, useEffect } from 'react';
import StockGrid from './StockGrid';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stocks, setStocks] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Simulate loading for now - will implement API call later
    const timer = setTimeout(() => {
      setLoading(false);
      // Mock data for initial display
      setStocks([
        {
          symbol: 'CBA.AX',
          company_name: 'Commonwealth Bank of Australia',
          current_price: 102.50,
          change: 1.25,
          change_percent: 1.23,
          volume: 1250000,
          market_status: 'closed'
        },
        {
          symbol: 'BHP.AX', 
          company_name: 'BHP Group Ltd',
          current_price: 43.85,
          change: -0.65,
          change_percent: -1.46,
          volume: 2100000,
          market_status: 'closed'
        },
        {
          symbol: 'CSL.AX',
          company_name: 'CSL Limited',
          current_price: 278.90,
          change: 3.20,
          change_percent: 1.16,
          volume: 680000,
          market_status: 'closed'
        }
      ]);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="flex">
          <div className="text-red-600">
            <h3 className="text-sm font-medium">Error loading dashboard data</h3>
            <div className="mt-2 text-sm">
              <p>{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">ASX Analytics Dashboard</h2>
            <p className="text-gray-600 mt-1">
              Real-time monitoring of Australian Stock Exchange top performers
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Last updated</p>
            <p className="text-lg font-medium text-gray-900">
              {new Date().toLocaleTimeString('en-AU')}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="flex items-center justify-center">
            <div className="loading">
              <div className="text-gray-500">Loading ASX data...</div>
            </div>
          </div>
        </div>
      ) : (
        <StockGrid stocks={stocks} />
      )}
    </div>
  );
};

export default Dashboard;