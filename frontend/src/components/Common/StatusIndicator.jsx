import React, { useState, useEffect } from 'react';
import { useWebSocket } from '../../hooks/useWebSocket';
import apiService from '../../services/api';

const StatusIndicator = () => {
  const { isConnected } = useWebSocket();
  const [marketStatus, setMarketStatus] = useState('closed');

  useEffect(() => {
    // Fetch market status from API
    const fetchMarketStatus = async () => {
      try {
        const status = await apiService.getMarketStatus();
        setMarketStatus(status.is_open ? 'open' : 'closed');
      } catch (error) {
        // Fallback to time-based calculation
        const now = new Date();
        const hour = now.getHours();
        const isWeekday = now.getDay() >= 1 && now.getDay() <= 5;
        const isMarketHours = hour >= 10 && hour < 16;
        
        setMarketStatus(isWeekday && isMarketHours ? 'open' : 'closed');
      }
    };

    fetchMarketStatus();
    
    // Update market status every minute
    const interval = setInterval(fetchMarketStatus, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center space-x-4 text-sm">
      {/* Connection Status */}
      <div className="flex items-center space-x-2">
        <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
        <span className="text-gray-600">
          {isConnected ? 'Connected' : 'Disconnected'}
        </span>
      </div>

      {/* Market Status */}
      <div className="flex items-center space-x-2">
        <div className={`w-2 h-2 rounded-full ${
          marketStatus === 'open' ? 'bg-green-500' : 'bg-gray-400'
        }`} />
        <span className="text-gray-600">
          ASX {marketStatus === 'open' ? 'Open' : 'Closed'}
        </span>
      </div>
    </div>
  );
};

export default StatusIndicator;