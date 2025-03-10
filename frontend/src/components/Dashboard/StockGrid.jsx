import React from 'react';
import { formatCurrency, formatPercentage, formatVolume } from '../../utils/formatters';

const StockCard = ({ stock }) => {
  const isPositive = stock.change > 0;
  const isNegative = stock.change < 0;
  
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{stock.symbol}</h3>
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
        <div className="flex justify-between text-sm text-gray-600">
          <span>Volume</span>
          <span className="font-medium">{formatVolume(stock.volume)}</span>
        </div>
      </div>
    </div>
  );
};

const StockGrid = ({ stocks }) => {
  if (!stocks || stocks.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <p className="text-gray-500">No stock data available</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {stocks.map((stock) => (
        <StockCard key={stock.symbol} stock={stock} />
      ))}
    </div>
  );
};

export default StockGrid;