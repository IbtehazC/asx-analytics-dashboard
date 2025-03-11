import { useState, useEffect, useCallback } from 'react';
import apiService from '../services/api';
import { useWebSocket } from './useWebSocket';

export const useStockData = (symbols = []) => {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  
  const { isConnected, lastMessage, subscribe, unsubscribe } = useWebSocket();

  // Fetch initial stock data from API
  const fetchStockData = useCallback(async () => {
    if (!symbols.length) {
      try {
        setLoading(true);
        const topStocks = await apiService.getTopStocks();
        setStocks(topStocks);
        setLastUpdated(new Date());
        setError(null);
      } catch (err) {
        console.error('Failed to fetch top stocks:', err);
        setError('Failed to load stock data');
      } finally {
        setLoading(false);
      }
    } else {
      try {
        setLoading(true);
        const stockPromises = symbols.map(symbol => 
          apiService.getStock(symbol).catch(err => {
            console.warn(`Failed to fetch ${symbol}:`, err);
            return null;
          })
        );
        
        const results = await Promise.all(stockPromises);
        const validStocks = results.filter(stock => stock !== null);
        setStocks(validStocks);
        setLastUpdated(new Date());
        setError(null);
      } catch (err) {
        console.error('Failed to fetch specific stocks:', err);
        setError('Failed to load stock data');
      } finally {
        setLoading(false);
      }
    }
  }, [symbols]);

  // Subscribe to WebSocket updates when connected
  useEffect(() => {
    if (isConnected && stocks.length > 0) {
      const symbolsToSubscribe = stocks.map(stock => stock.symbol);
      subscribe(symbolsToSubscribe);
      
      return () => {
        unsubscribe(symbolsToSubscribe);
      };
    }
  }, [isConnected, stocks, subscribe, unsubscribe]);

  // Handle WebSocket messages
  useEffect(() => {
    if (lastMessage && lastMessage.type === 'stock_update') {
      setStocks(prevStocks => {
        const updatedStocks = prevStocks.map(stock => 
          stock.symbol === lastMessage.symbol 
            ? { ...stock, ...lastMessage.data }
            : stock
        );
        
        // If this is a new stock not in our current list, add it
        const existingStock = prevStocks.find(stock => stock.symbol === lastMessage.symbol);
        if (!existingStock) {
          return [...updatedStocks, lastMessage.data];
        }
        
        return updatedStocks;
      });
      
      setLastUpdated(new Date());
    }
  }, [lastMessage]);

  // Initial data fetch
  useEffect(() => {
    fetchStockData();
  }, [fetchStockData]);

  const refreshData = useCallback(() => {
    fetchStockData();
  }, [fetchStockData]);

  return {
    stocks,
    loading,
    error,
    lastUpdated,
    isConnected,
    refreshData
  };
};