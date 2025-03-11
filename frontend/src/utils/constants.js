/**
 * Frontend constants for ASX Analytics Dashboard
 */

// API Configuration
export const API_ENDPOINTS = {
  STOCKS_TOP: '/api/stocks/top',
  STOCKS_SYMBOL: '/api/stocks',
  ECONOMIC_RBA: '/api/economic/rba-cash-rate',
  ECONOMIC_INDICATORS: '/api/economic/indicators',
  ECONOMIC_MARKET_STATUS: '/api/economic/market-status',
  MONITORING_STATS: '/api/monitoring/stats',
  HEALTH: '/health'
};

// WebSocket Configuration
export const WS_MESSAGE_TYPES = {
  PING: 'ping',
  PONG: 'pong',
  SUBSCRIBE: 'subscribe',
  UNSUBSCRIBE: 'unsubscribe',
  STOCK_UPDATE: 'stock_update',
  SUBSCRIPTION_CONFIRMED: 'subscription_confirmed',
  UNSUBSCRIPTION_CONFIRMED: 'unsubscription_confirmed'
};

// ASX Market Configuration
export const ASX_MARKET = {
  OPEN_HOUR: 10,
  CLOSE_HOUR: 16,
  TIMEZONE: 'Australia/Sydney',
  TRADING_DAYS: [1, 2, 3, 4, 5] // Monday to Friday
};

// Top ASX stocks for monitoring
export const ASX_TOP_STOCKS = [
  'CBA.AX',  // Commonwealth Bank
  'BHP.AX',  // BHP Group
  'CSL.AX',  // CSL Limited
  'WBC.AX',  // Westpac Banking Corp
  'ANZ.AX',  // ANZ Group Holdings
  'NAB.AX',  // National Australia Bank
  'WES.AX',  // Wesfarmers
  'MQG.AX',  // Macquarie Group
  'TCL.AX',  // Transurban Group
  'RIO.AX',  // Rio Tinto
];

// Chart Configuration
export const CHART_COLORS = {
  PRIMARY: '#3B82F6',
  SUCCESS: '#22C55E',
  DANGER: '#EF4444',
  WARNING: '#F59E0B',
  INFO: '#06B6D4',
  SECONDARY: '#6B7280'
};

// Update intervals (in milliseconds)
export const UPDATE_INTERVALS = {
  STOCK_DATA: 30000,      // 30 seconds
  MARKET_STATUS: 60000,   // 1 minute
  WEBSOCKET_PING: 30000,  // 30 seconds
  CHART_REFRESH: 5000     // 5 seconds
};

// Formatting defaults
export const FORMAT_DEFAULTS = {
  CURRENCY: 'AUD',
  LOCALE: 'en-AU',
  DECIMAL_PLACES: 2
};