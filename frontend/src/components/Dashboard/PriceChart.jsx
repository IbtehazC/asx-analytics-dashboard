import React, { useState, useEffect } from 'react';
import RealtimeChart from '../Charts/RealtimeChart';
import { useStockData } from '../../hooks/useStockData';
import { ASX_TOP_STOCKS } from '../../utils/constants';

const PriceChart = ({ selectedSymbol: initialSymbol }) => {
  const [selectedSymbol, setSelectedSymbol] = useState(initialSymbol || ASX_TOP_STOCKS[0]);
  const [chartData, setChartData] = useState([]);
  const { stocks, isConnected } = useStockData();

  // Generate mock historical data for chart demo
  useEffect(() => {
    const selectedStock = stocks.find(stock => stock.symbol === selectedSymbol);
    if (!selectedStock) return;

    // Generate sample intraday data points
    const generateMockData = (basePrice, volatility = 0.02) => {
      const points = [];
      const now = Date.now();
      const startOfDay = new Date();
      startOfDay.setHours(10, 0, 0, 0); // 10 AM market open
      
      // Generate data points every 5 minutes from market open
      for (let i = 0; i < 72; i++) { // 6 hours * 12 five-minute intervals
        const timestamp = startOfDay.getTime() + (i * 5 * 60 * 1000);
        if (timestamp > now) break;

        // Add some realistic price movement
        const randomChange = (Math.random() - 0.5) * volatility;
        const previousPrice = i === 0 ? basePrice : points[i - 1].price;
        const newPrice = previousPrice * (1 + randomChange);
        
        points.push({
          timestamp: timestamp,
          price: newPrice,
          volume: Math.floor(Math.random() * 100000) + 10000,
          change: newPrice - basePrice
        });
      }
      
      return points;
    };

    const mockData = generateMockData(selectedStock.current_price);
    setChartData(mockData);
  }, [selectedSymbol, stocks]);

  // Update chart with real-time data
  useEffect(() => {
    const selectedStock = stocks.find(stock => stock.symbol === selectedSymbol);
    if (!selectedStock || !isConnected) return;

    // Add new real-time point to chart data
    const newPoint = {
      timestamp: Date.now(),
      price: selectedStock.current_price,
      volume: selectedStock.volume,
      change: selectedStock.change
    };

    setChartData(prevData => {
      const updatedData = [...prevData, newPoint];
      // Keep only last 100 points for performance
      return updatedData.slice(-100);
    });
  }, [stocks, selectedSymbol, isConnected]);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Chart Controls */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Price Movement</h3>
          <p className="text-sm text-gray-600">Intraday price chart with live updates</p>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Stock Selector */}
          <select
            value={selectedSymbol}
            onChange={(e) => setSelectedSymbol(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {ASX_TOP_STOCKS.map(symbol => {
              const stock = stocks.find(s => s.symbol === symbol);
              return (
                <option key={symbol} value={symbol}>
                  {symbol} {stock ? `- ${stock.company_name}` : ''}
                </option>
              );
            })}
          </select>

          {/* Live Indicator */}
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
            }`} />
            <span className="text-xs text-gray-600">
              {isConnected ? 'LIVE' : 'OFFLINE'}
            </span>
          </div>
        </div>
      </div>

      {/* Chart Component */}
      <RealtimeChart 
        symbol={selectedSymbol}
        data={chartData}
        height={400}
      />

      {/* Chart Info */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        {(() => {
          const selectedStock = stocks.find(stock => stock.symbol === selectedSymbol);
          if (!selectedStock) return null;

          return (
            <>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-gray-600">Open</p>
                <p className="font-semibold">
                  ${(selectedStock.current_price - selectedStock.change).toFixed(2)}
                </p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-gray-600">Current</p>
                <p className="font-semibold">${selectedStock.current_price.toFixed(2)}</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-gray-600">Change</p>
                <p className={`font-semibold ${
                  selectedStock.change > 0 ? 'text-green-600' : 
                  selectedStock.change < 0 ? 'text-red-600' : 'text-gray-600'
                }`}>
                  {selectedStock.change > 0 ? '+' : ''}${selectedStock.change.toFixed(2)}
                </p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-gray-600">Volume</p>
                <p className="font-semibold">{selectedStock.volume?.toLocaleString() || 'N/A'}</p>
              </div>
            </>
          );
        })()}
      </div>
    </div>
  );
};

export default PriceChart;