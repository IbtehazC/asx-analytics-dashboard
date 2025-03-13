import React, { useState, useMemo, memo } from 'react';
import { formatCurrency, formatPercentage, formatVolume, formatMarketCap } from '../../utils/formatters';
import { getPriceChangeClass } from '../../utils/helpers';

const StockCard = memo(({ stock, onSelect }) => {
  const isPositive = stock.change > 0;
  const isNegative = stock.change < 0;
  
  return (
    <div 
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => onSelect && onSelect(stock)}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <h3 className="text-lg font-semibold text-gray-900">{stock.symbol}</h3>
            {stock.sector && (
              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                {stock.sector}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-600 truncate">{stock.company_name}</p>
        </div>
        <div className={`px-2 py-1 rounded text-xs font-medium ${
          stock.market_status === 'open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
        }`}>
          {stock.market_status === 'open' ? 'LIVE' : 'CLOSED'}
        </div>
      </div>
      
      <div className="mt-4">
        <div className="flex items-baseline space-x-2">
          <span className="text-2xl font-bold text-gray-900">
            {formatCurrency(stock.current_price)}
          </span>
          <span className={`text-sm font-medium ${
            isPositive ? 'text-green-600' : isNegative ? 'text-red-600' : 'text-gray-600'
          }`}>
            {isPositive ? '+' : ''}{formatCurrency(stock.change)}
          </span>
        </div>
        
        <div className={`text-sm font-medium ${
          isPositive ? 'text-green-600' : isNegative ? 'text-red-600' : 'text-gray-600'
        }`}>
          {isPositive ? '+' : ''}{formatPercentage(stock.change_percent)}
        </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Volume</span>
            <span className="font-medium">{formatVolume(stock.volume)}</span>
          </div>
          {stock.market_cap && (
            <div className="flex justify-between text-gray-600">
              <span>Mkt Cap</span>
              <span className="font-medium">{formatMarketCap(stock.market_cap)}</span>
            </div>
          )}
        </div>
        {stock.industry && (
          <div className="mt-2 text-xs text-gray-500">
            {stock.industry}
          </div>
        )}
      </div>
    </div>
  );
});

// Add display name for debugging
StockCard.displayName = 'StockCard';

const StockGrid = ({ stocks, onStockSelect }) => {
  const [sortBy, setSortBy] = useState('symbol');
  const [filterBy, setFilterBy] = useState('all');

  // Sort and filter stocks
  const processedStocks = useMemo(() => {
    if (!stocks || stocks.length === 0) return [];

    let filtered = [...stocks];

    // Apply filters
    if (filterBy !== 'all') {
      filtered = filtered.filter(stock => {
        switch (filterBy) {
          case 'gainers':
            return stock.change > 0;
          case 'losers':
            return stock.change < 0;
          case 'active':
            return stock.volume > 1000000; // High volume threshold
          default:
            return true;
        }
      });
    }

    // Apply sorting
    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'change':
          return b.change_percent - a.change_percent;
        case 'volume':
          return b.volume - a.volume;
        case 'market_cap':
          return (b.market_cap || 0) - (a.market_cap || 0);
        case 'price':
          return b.current_price - a.current_price;
        case 'symbol':
        default:
          return a.symbol.localeCompare(b.symbol);
      }
    });
  }, [stocks, sortBy, filterBy]);

  if (!stocks || stocks.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <p className="text-gray-500">No stock data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">Sort by:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="symbol">Symbol</option>
              <option value="change">Performance</option>
              <option value="volume">Volume</option>
              <option value="market_cap">Market Cap</option>
              <option value="price">Price</option>
            </select>
          </div>
          
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">Filter:</label>
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Stocks</option>
              <option value="gainers">Gainers</option>
              <option value="losers">Losers</option>
              <option value="active">High Volume</option>
            </select>
          </div>
        </div>

        <div className="text-sm text-gray-600">
          Showing {processedStocks.length} of {stocks.length} stocks
        </div>
      </div>

      {/* Stock Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {processedStocks.map((stock) => (
          <StockCard 
            key={stock.symbol} 
            stock={stock} 
            onSelect={onStockSelect}
          />
        ))}
      </div>

      {processedStocks.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">No stocks match the current filter</p>
        </div>
      )}
    </div>
  );
};

export default StockGrid;