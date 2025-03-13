/**
 * Utility functions for formatting financial data in Australian context
 */

export const formatCurrency = (amount, currency = 'AUD') => {
  if (amount === null || amount === undefined || isNaN(amount)) return 'N/A';
  
  // Handle very large numbers
  if (Math.abs(amount) > 1e12) {
    return 'N/A'; // Probably invalid data
  }
  
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

export const formatPercentage = (value) => {
  if (value === null || value === undefined || isNaN(value)) return 'N/A';
  
  // Handle extreme percentages
  if (Math.abs(value) > 1000) {
    return 'N/A'; // Probably invalid data
  }
  
  return new Intl.NumberFormat('en-AU', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value / 100);
};

export const formatVolume = (volume) => {
  if (!volume) return 'N/A';
  
  if (volume >= 1000000) {
    return `${(volume / 1000000).toFixed(1)}M`;
  } else if (volume >= 1000) {
    return `${(volume / 1000).toFixed(1)}K`;
  }
  
  return volume.toLocaleString('en-AU');
};

export const formatMarketCap = (marketCap) => {
  if (!marketCap) return 'N/A';
  
  if (marketCap >= 1000000000) {
    return `$${(marketCap / 1000000000).toFixed(1)}B`;
  } else if (marketCap >= 1000000) {
    return `$${(marketCap / 1000000).toFixed(1)}M`;
  }
  
  return formatCurrency(marketCap);
};

export const formatTimestamp = (timestamp) => {
  if (!timestamp) return 'N/A';
  
  const date = new Date(timestamp);
  return date.toLocaleString('en-AU', {
    timeZone: 'Australia/Sydney',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

export const formatTime = (timestamp) => {
  if (!timestamp) return 'N/A';
  
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-AU', {
    timeZone: 'Australia/Sydney',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

export const getPriceChangeClass = (change) => {
  if (change > 0) return 'price-positive';
  if (change < 0) return 'price-negative';
  return 'price-neutral';
};