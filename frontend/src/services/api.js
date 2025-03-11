/**
 * API service for communicating with the ASX Analytics backend
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error);
      throw error;
    }
  }

  // Stock data endpoints
  async getTopStocks() {
    return this.request('/api/stocks/top');
  }

  async getStock(symbol) {
    return this.request(`/api/stocks/${symbol}`);
  }

  // Economic data endpoints
  async getRBACashRate() {
    return this.request('/api/economic/rba-cash-rate');
  }

  async getEconomicIndicators() {
    return this.request('/api/economic/indicators');
  }

  async getMarketStatus() {
    return this.request('/api/economic/market-status');
  }

  // Monitoring endpoints
  async getSystemStats() {
    return this.request('/api/monitoring/stats');
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }
}

export default new ApiService();