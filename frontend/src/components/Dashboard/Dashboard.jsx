import React, { useState } from 'react';
import StockGrid from './StockGrid';
import PriceChart from './PriceChart';
import EconomicPanel from './EconomicPanel';
import { useStockData } from '../../hooks/useStockData';
import { formatTime } from '../../utils/formatters';

const Dashboard = () => {
  const { stocks, loading, error, lastUpdated, isConnected, refreshData } = useStockData();
  const [activeTab, setActiveTab] = useState('overview');

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="flex items-start justify-between">
          <div className="text-red-600">
            <h3 className="text-sm font-medium">Error loading dashboard data</h3>
            <div className="mt-2 text-sm">
              <p>{error}</p>
            </div>
          </div>
          <button
            onClick={refreshData}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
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
            <div className="flex items-center space-x-4">
              <div>
                <p className="text-sm text-gray-500">Last updated</p>
                <p className="text-lg font-medium text-gray-900">
                  {lastUpdated ? formatTime(lastUpdated) : 'Never'}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-sm text-gray-600">
                  {isConnected ? 'Live' : 'Offline'}
                </span>
              </div>
              <button
                onClick={refreshData}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {loading ? 'Loading...' : 'Refresh'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {[
              { id: 'overview', name: 'Overview', icon: '📊' },
              { id: 'charts', name: 'Charts', icon: '📈' },
              { id: 'economic', name: 'Economic', icon: '🏦' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
              >
                <span>{tab.icon}</span>
                <span>{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="loading">
                <div className="text-gray-500">Loading ASX data...</div>
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && <StockGrid stocks={stocks} />}
              {activeTab === 'charts' && <PriceChart />}
              {activeTab === 'economic' && <EconomicPanel />}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;