import { useState, useEffect, useCallback } from 'react';
import apiService from '../services/api';

export const useEconomicData = () => {
  const [rbaCashRate, setRbaCashRate] = useState(null);
  const [economicIndicators, setEconomicIndicators] = useState([]);
  const [marketStatus, setMarketStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEconomicData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch data in parallel
      const [cashRateData, indicatorsData, marketStatusData] = await Promise.allSettled([
        apiService.getRBACashRate(),
        apiService.getEconomicIndicators(),
        apiService.getMarketStatus()
      ]);

      // Process RBA cash rate
      if (cashRateData.status === 'fulfilled') {
        setRbaCashRate(cashRateData.value);
      } else {
        console.warn('Failed to fetch RBA cash rate:', cashRateData.reason);
      }

      // Process economic indicators
      if (indicatorsData.status === 'fulfilled') {
        setEconomicIndicators(indicatorsData.value);
      } else {
        console.warn('Failed to fetch economic indicators:', indicatorsData.reason);
      }

      // Process market status
      if (marketStatusData.status === 'fulfilled') {
        setMarketStatus(marketStatusData.value);
      } else {
        console.warn('Failed to fetch market status:', marketStatusData.reason);
        // Fallback to client-side calculation
        const now = new Date();
        const hour = now.getHours();
        const isWeekday = now.getDay() >= 1 && now.getDay() <= 5;
        const isMarketHours = hour >= 10 && hour < 16;
        
        setMarketStatus({
          is_open: isWeekday && isMarketHours,
          timezone: 'Australia/Sydney'
        });
      }

    } catch (err) {
      console.error('Error fetching economic data:', err);
      setError('Failed to load economic data');
    } finally {
      setLoading(false);
    }
  }, []);

  // Refresh data
  const refreshData = useCallback(() => {
    fetchEconomicData();
  }, [fetchEconomicData]);

  // Fetch data on mount
  useEffect(() => {
    fetchEconomicData();
  }, [fetchEconomicData]);

  return {
    rbaCashRate,
    economicIndicators,
    marketStatus,
    loading,
    error,
    refreshData
  };
};