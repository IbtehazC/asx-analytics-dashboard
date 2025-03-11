import React, { useMemo } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { formatCurrency, formatPercentage } from '../../utils/formatters';
import { CHART_COLORS } from '../../utils/constants';

const CorrelationChart = ({ 
  stocksData = [], 
  referenceStock = 'CBA.AX',
  height = 400 
}) => {
  // Process data for correlation analysis
  const correlationData = useMemo(() => {
    if (!stocksData || stocksData.length < 2) return [];

    // Find reference stock data
    const refStock = stocksData.find(stock => stock.symbol === referenceStock);
    if (!refStock) return [];

    // Calculate correlation points
    const points = stocksData
      .filter(stock => stock.symbol !== referenceStock && stock.change_percent !== undefined)
      .map(stock => ({
        symbol: stock.symbol,
        company_name: stock.company_name,
        x: refStock.change_percent || 0, // Reference stock change %
        y: stock.change_percent || 0,    // This stock change %
        price: stock.current_price,
        volume: stock.volume,
        sector: stock.sector,
        // Color based on sector or performance
        color: getStockColor(stock.sector, stock.change_percent)
      }));

    return points;
  }, [stocksData, referenceStock]);

  // Get color based on sector or performance
  const getStockColor = (sector, changePercent) => {
    // Sector-based coloring
    const sectorColors = {
      'Financials': CHART_COLORS.PRIMARY,
      'Materials': '#8B5A2B',
      'Healthcare': CHART_COLORS.SUCCESS,
      'Consumer Discretionary': '#9333EA',
      'Industrials': '#F59E0B',
      'Energy': '#DC2626',
      'Technology': '#06B6D4',
      'Telecommunications': '#EC4899'
    };

    if (sector && sectorColors[sector]) {
      return sectorColors[sector];
    }

    // Fallback to performance-based coloring
    if (changePercent > 0) return CHART_COLORS.SUCCESS;
    if (changePercent < 0) return CHART_COLORS.DANGER;
    return CHART_COLORS.SECONDARY;
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg min-w-[200px]">
          <h4 className="font-semibold text-gray-900 mb-2">{data.symbol}</h4>
          <p className="text-sm text-gray-600 mb-2">{data.company_name}</p>
          
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Price:</span>
              <span className="font-medium">{formatCurrency(data.price)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Change:</span>
              <span className={`font-medium ${
                data.y > 0 ? 'text-green-600' : data.y < 0 ? 'text-red-600' : 'text-gray-600'
              }`}>
                {formatPercentage(data.y)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">{referenceStock}:</span>
              <span className={`font-medium ${
                data.x > 0 ? 'text-green-600' : data.x < 0 ? 'text-red-600' : 'text-gray-600'
              }`}>
                {formatPercentage(data.x)}
              </span>
            </div>
            {data.sector && (
              <div className="flex justify-between">
                <span className="text-gray-600">Sector:</span>
                <span className="font-medium text-xs">{data.sector}</span>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  // Calculate correlation coefficient (simplified)
  const correlationCoeff = useMemo(() => {
    if (correlationData.length < 2) return 0;

    const xValues = correlationData.map(d => d.x);
    const yValues = correlationData.map(d => d.y);
    
    const n = xValues.length;
    const sumX = xValues.reduce((a, b) => a + b, 0);
    const sumY = yValues.reduce((a, b) => a + b, 0);
    const sumXY = xValues.reduce((sum, x, i) => sum + x * yValues[i], 0);
    const sumXX = xValues.reduce((sum, x) => sum + x * x, 0);
    const sumYY = yValues.reduce((sum, y) => sum + y * y, 0);

    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumXX - sumX * sumX) * (n * sumYY - sumY * sumY));
    
    return denominator === 0 ? 0 : numerator / denominator;
  }, [correlationData]);

  if (!correlationData || correlationData.length === 0) {
    return (
      <div 
        className="flex items-center justify-center bg-gray-50 rounded-lg border border-gray-200"
        style={{ height: height }}
      >
        <div className="text-center">
          <p className="text-gray-500 text-sm">No correlation data available</p>
          <p className="text-gray-400 text-xs mt-1">Need at least 2 stocks with price changes</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      {/* Chart Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Stock Correlation Analysis</h3>
          <p className="text-sm text-gray-600">
            Performance vs {referenceStock} (Today's Change %)
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">Correlation</p>
          <p className={`text-lg font-bold ${
            Math.abs(correlationCoeff) > 0.7 ? 'text-blue-600' : 
            Math.abs(correlationCoeff) > 0.3 ? 'text-yellow-600' : 'text-gray-600'
          }`}>
            {correlationCoeff.toFixed(3)}
          </p>
        </div>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={height}>
        <ScatterChart
          margin={{
            top: 20,
            right: 30,
            bottom: 60,
            left: 60,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
          
          <XAxis 
            type="number"
            dataKey="x"
            name={`${referenceStock} Change %`}
            tickFormatter={(value) => `${value.toFixed(1)}%`}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#6b7280' }}
            label={{ 
              value: `${referenceStock} Change %`, 
              position: 'insideBottom', 
              offset: -5,
              style: { textAnchor: 'middle', fontSize: '12px', fill: '#6b7280' }
            }}
          />
          
          <YAxis 
            type="number"
            dataKey="y"
            name="Stock Change %"
            tickFormatter={(value) => `${value.toFixed(1)}%`}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#6b7280' }}
            label={{ 
              value: 'Stock Change %', 
              angle: -90, 
              position: 'insideLeft',
              style: { textAnchor: 'middle', fontSize: '12px', fill: '#6b7280' }
            }}
          />
          
          <Tooltip content={<CustomTooltip />} />
          
          {/* Reference lines for zero change */}
          <ReferenceLine x={0} stroke="#9ca3af" strokeDasharray="2 2" />
          <ReferenceLine y={0} stroke="#9ca3af" strokeDasharray="2 2" />
          
          <Scatter 
            data={correlationData} 
            fill={CHART_COLORS.PRIMARY}
          >
            {correlationData.map((entry, index) => (
              <Scatter 
                key={`cell-${index}`} 
                fill={entry.color}
              />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>

      {/* Chart Legend/Info */}
      <div className="mt-4 flex justify-between items-center text-xs text-gray-500">
        <div className="flex items-center space-x-4">
          <span>{correlationData.length} stocks plotted</span>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span>Positive</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
            <span>Negative</span>
          </div>
        </div>
        <span>
          {Math.abs(correlationCoeff) > 0.7 ? 'Strong' : 
           Math.abs(correlationCoeff) > 0.3 ? 'Moderate' : 'Weak'} correlation
        </span>
      </div>
    </div>
  );
};

export default CorrelationChart;