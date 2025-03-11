import React, { useState, useEffect, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { formatCurrency, formatTime } from '../../utils/formatters';
import { CHART_COLORS } from '../../utils/constants';

const RealtimeChart = ({ 
  symbol, 
  data = [], 
  height = 300, 
  showGrid = true,
  showTooltip = true 
}) => {
  const [chartData, setChartData] = useState([]);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 0 });

  // Process and prepare chart data
  useEffect(() => {
    if (!data || data.length === 0) {
      setChartData([]);
      return;
    }

    // Convert data to chart format
    const processedData = data.map((point, index) => ({
      timestamp: point.timestamp || Date.now() + (index * 60000), // 1 minute intervals
      price: parseFloat(point.price || point.current_price || 0),
      volume: parseInt(point.volume || 0),
      change: parseFloat(point.change || 0),
      formattedTime: formatTime(new Date(point.timestamp || Date.now()))
    })).filter(point => point.price > 0);

    // Sort by timestamp
    processedData.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    // Calculate price range for better y-axis scaling
    if (processedData.length > 0) {
      const prices = processedData.map(d => d.price);
      const min = Math.min(...prices);
      const max = Math.max(...prices);
      const padding = (max - min) * 0.05; // 5% padding
      
      setPriceRange({
        min: Math.max(0, min - padding),
        max: max + padding
      });
    }

    setChartData(processedData);
  }, [data]);

  // Custom tooltip component
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-sm text-gray-600 mb-1">{data.formattedTime}</p>
          <p className="text-lg font-semibold text-gray-900">
            {formatCurrency(data.price)}
          </p>
          {data.change !== 0 && (
            <p className={`text-sm font-medium ${
              data.change > 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {data.change > 0 ? '+' : ''}{formatCurrency(data.change)}
            </p>
          )}
          <p className="text-xs text-gray-500">
            Volume: {data.volume.toLocaleString()}
          </p>
        </div>
      );
    }
    return null;
  };

  // Determine line color based on overall trend
  const lineColor = useMemo(() => {
    if (chartData.length < 2) return CHART_COLORS.PRIMARY;
    
    const firstPrice = chartData[0].price;
    const lastPrice = chartData[chartData.length - 1].price;
    
    if (lastPrice > firstPrice) return CHART_COLORS.SUCCESS;
    if (lastPrice < firstPrice) return CHART_COLORS.DANGER;
    return CHART_COLORS.SECONDARY;
  }, [chartData]);

  // Calculate opening price for reference line
  const openingPrice = chartData.length > 0 ? chartData[0].price : 0;

  if (!chartData || chartData.length === 0) {
    return (
      <div 
        className="flex items-center justify-center bg-gray-50 rounded-lg border border-gray-200"
        style={{ height: height }}
      >
        <div className="text-center">
          <p className="text-gray-500 text-sm">No chart data available</p>
          <p className="text-gray-400 text-xs mt-1">
            {symbol ? `Waiting for ${symbol} data...` : 'Select a stock to view chart'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      {/* Chart Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{symbol}</h3>
          <p className="text-sm text-gray-600">Real-time Price Movement</p>
        </div>
        <div className="text-right">
          {chartData.length > 0 && (
            <>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(chartData[chartData.length - 1].price)}
              </p>
              <p className={`text-sm font-medium ${
                chartData[chartData.length - 1].change > 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {chartData[chartData.length - 1].change > 0 ? '+' : ''}
                {formatCurrency(chartData[chartData.length - 1].change)}
              </p>
            </>
          )}
        </div>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={height}>
        <LineChart
          data={chartData}
          margin={{
            top: 10,
            right: 30,
            left: 20,
            bottom: 10,
          }}
        >
          {showGrid && (
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="#f3f4f6" 
              horizontal={true}
              vertical={false}
            />
          )}
          
          <XAxis 
            dataKey="timestamp"
            type="number"
            scale="time"
            domain={['dataMin', 'dataMax']}
            tickFormatter={(timestamp) => formatTime(new Date(timestamp))}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#6b7280' }}
          />
          
          <YAxis 
            domain={[priceRange.min, priceRange.max]}
            tickFormatter={(value) => `$${value.toFixed(2)}`}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#6b7280' }}
            width={80}
          />
          
          {showTooltip && <Tooltip content={<CustomTooltip />} />}
          
          {/* Reference line for opening price */}
          {openingPrice > 0 && (
            <ReferenceLine 
              y={openingPrice} 
              stroke="#9ca3af" 
              strokeDasharray="2 2"
              label={{ value: "Open", position: "insideTopRight", fontSize: 10 }}
            />
          )}
          
          <Line
            type="monotone"
            dataKey="price"
            stroke={lineColor}
            strokeWidth={2}
            dot={false}
            activeDot={{ 
              r: 4, 
              fill: lineColor,
              strokeWidth: 2,
              stroke: '#ffffff'
            }}
          />
        </LineChart>
      </ResponsiveContainer>

      {/* Chart Footer */}
      <div className="mt-2 flex justify-between items-center text-xs text-gray-500">
        <span>{chartData.length} data points</span>
        <span>Last updated: {formatTime(new Date())}</span>
      </div>
    </div>
  );
};

export default RealtimeChart;