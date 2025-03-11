/**
 * Helper utility functions for the ASX Analytics Dashboard
 */

import { ASX_MARKET } from './constants';

/**
 * Check if ASX market is currently open
 */
export const isMarketOpen = () => {
  const now = new Date();
  const sydneyTime = new Date(now.toLocaleString("en-US", {timeZone: ASX_MARKET.TIMEZONE}));
  
  const dayOfWeek = sydneyTime.getDay();
  const hour = sydneyTime.getHours();
  
  // Check if it's a trading day (Monday-Friday)
  const isTradingDay = ASX_MARKET.TRADING_DAYS.includes(dayOfWeek);
  
  // Check if it's trading hours (10 AM - 4 PM)
  const isTradingHours = hour >= ASX_MARKET.OPEN_HOUR && hour < ASX_MARKET.CLOSE_HOUR;
  
  return isTradingDay && isTradingHours;
};

/**
 * Get market status string
 */
export const getMarketStatus = () => {
  return isMarketOpen() ? 'open' : 'closed';
};

/**
 * Calculate time until market opens/closes
 */
export const getTimeUntilMarketChange = () => {
  const now = new Date();
  const sydneyTime = new Date(now.toLocaleString("en-US", {timeZone: ASX_MARKET.TIMEZONE}));
  
  if (isMarketOpen()) {
    // Market is open, calculate time until close
    const closeTime = new Date(sydneyTime);
    closeTime.setHours(ASX_MARKET.CLOSE_HOUR, 0, 0, 0);
    
    const timeDiff = closeTime - sydneyTime;
    return {
      status: 'closing',
      milliseconds: timeDiff,
      hours: Math.floor(timeDiff / (1000 * 60 * 60)),
      minutes: Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60))
    };
  } else {
    // Market is closed, calculate time until next open
    const openTime = new Date(sydneyTime);
    openTime.setHours(ASX_MARKET.OPEN_HOUR, 0, 0, 0);
    
    // If it's weekend or after market hours today, move to next trading day
    const dayOfWeek = sydneyTime.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6 || 
        (ASX_MARKET.TRADING_DAYS.includes(dayOfWeek) && sydneyTime.getHours() >= ASX_MARKET.CLOSE_HOUR)) {
      // Move to next Monday if it's weekend, or next day if it's after hours
      const daysToAdd = dayOfWeek === 0 ? 1 : dayOfWeek === 6 ? 2 : 1;
      openTime.setDate(openTime.getDate() + daysToAdd);
    }
    
    const timeDiff = openTime - sydneyTime;
    return {
      status: 'opening',
      milliseconds: timeDiff,
      hours: Math.floor(timeDiff / (1000 * 60 * 60)),
      minutes: Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60))
    };
  }
};

/**
 * Validate ASX stock symbol
 */
export const isValidASXSymbol = (symbol) => {
  if (!symbol || typeof symbol !== 'string') return false;
  
  // ASX symbols should end with .AX and have 2-4 letter code before that
  const pattern = /^[A-Z]{2,4}\.AX$/;
  return pattern.test(symbol);
};

/**
 * Format ASX symbol (ensure .AX suffix)
 */
export const formatASXSymbol = (symbol) => {
  if (!symbol) return '';
  
  const upperSymbol = symbol.toUpperCase();
  if (upperSymbol.endsWith('.AX')) {
    return upperSymbol;
  }
  
  return `${upperSymbol}.AX`;
};

/**
 * Get price change direction
 */
export const getPriceDirection = (change) => {
  if (change > 0) return 'up';
  if (change < 0) return 'down';
  return 'neutral';
};

/**
 * Get CSS class for price change
 */
export const getPriceChangeClass = (change) => {
  const direction = getPriceDirection(change);
  
  switch (direction) {
    case 'up':
      return 'text-green-600';
    case 'down':
      return 'text-red-600';
    default:
      return 'text-gray-600';
  }
};

/**
 * Debounce function for API calls
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Generate unique ID for components
 */
export const generateId = (prefix = 'id') => {
  return `${prefix}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Check if value is a number
 */
export const isNumeric = (value) => {
  return !isNaN(parseFloat(value)) && isFinite(value);
};