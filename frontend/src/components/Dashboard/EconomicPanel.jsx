import React from 'react';
import { useEconomicData } from '../../hooks/useEconomicData';
import { formatCurrency, formatPercentage, formatTimestamp } from '../../utils/formatters';
import CorrelationChart from '../Charts/CorrelationChart';
import { useStockData } from '../../hooks/useStockData';

const EconomicIndicatorCard = ({ title, value, change, unit, lastUpdated, icon }) => (
  <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <div className="flex items-center space-x-2 mb-2">
          {icon && <div className="text-blue-600">{icon}</div>}
          <h4 className="text-sm font-medium text-gray-900">{title}</h4>
        </div>
        
        <div className="space-y-1">
          <p className="text-2xl font-bold text-gray-900">
            {value !== null && value !== undefined ? `${value}${unit}` : 'N/A'}
          </p>
          
          {change !== null && change !== undefined && (
            <p className={`text-sm font-medium ${
              change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : 'text-gray-600'
            }`}>
              {change > 0 ? '+' : ''}{change}{unit} from previous
            </p>
          )}
          
          {lastUpdated && (
            <p className="text-xs text-gray-500">
              Updated: {formatTimestamp(lastUpdated)}
            </p>
          )}
        </div>
      </div>
    </div>
  </div>
);

const MarketStatusCard = ({ marketStatus }) => (
  <div className="bg-white rounded-lg border border-gray-200 p-4">
    <div className="flex items-center justify-between">
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-2">ASX Market Status</h4>
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${
            marketStatus?.is_open ? 'bg-green-500' : 'bg-red-500'
          }`} />
          <span className="text-lg font-semibold text-gray-900">
            {marketStatus?.is_open ? 'OPEN' : 'CLOSED'}
          </span>
        </div>
        
        {marketStatus?.next_open && (
          <p className="text-xs text-gray-500 mt-1">
            Next open: {formatTimestamp(marketStatus.next_open)}
          </p>
        )}
        
        {marketStatus?.next_close && (
          <p className="text-xs text-gray-500 mt-1">
            Closes: {formatTimestamp(marketStatus.next_close)}
          </p>
        )}
      </div>
      
      <div className="text-right text-xs text-gray-500">
        <p>Trading Hours</p>
        <p className="font-medium text-gray-700">10:00 AM - 4:00 PM</p>
        <p>AEST/AEDT</p>
      </div>
    </div>
  </div>
);

const BankingSectorCorrelation = () => {
  const { stocks } = useStockData();
  
  // Filter banking sector stocks
  const bankingStocks = stocks.filter(stock => 
    ['CBA.AX', 'WBC.AX', 'ANZ.AX', 'NAB.AX'].includes(stock.symbol)
  );

  if (bankingStocks.length < 2) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-2">Banking Sector Correlation</h4>
        <div className="text-center text-gray-500 py-8">
          <p>Loading banking sector data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-4">
        <h4 className="text-lg font-semibold text-gray-900">Banking Sector Correlation</h4>
        <p className="text-sm text-gray-600">
          Big Four banks performance correlation with CBA
        </p>
      </div>
      
      <CorrelationChart 
        stocksData={bankingStocks}
        referenceStock="CBA.AX"
        height={300}
      />
      
      {/* Banking stocks summary */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        {bankingStocks.map(stock => (
          <div key={stock.symbol} className="text-center p-2 bg-gray-50 rounded">
            <p className="text-xs font-medium text-gray-700">{stock.symbol}</p>
            <p className="text-sm font-semibold">{formatCurrency(stock.current_price)}</p>
            <p className={`text-xs ${
              stock.change_percent > 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {formatPercentage(stock.change_percent)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

const EconomicPanel = () => {
  const { 
    rbaCashRate, 
    economicIndicators, 
    marketStatus, 
    loading, 
    error,
    refreshData 
  } = useEconomicData();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-lg border border-gray-200 p-4 animate-pulse">
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-8 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-red-800">Error loading economic data</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
          </div>
          <button 
            onClick={refreshData}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Key Economic Indicators */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Economic Indicators</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* RBA Cash Rate */}
          <EconomicIndicatorCard
            title="RBA Cash Rate"
            value={rbaCashRate?.rate}
            change={rbaCashRate?.change_from_previous}
            unit="%"
            lastUpdated={rbaCashRate?.date}
            icon={<span className="text-lg">🏦</span>}
          />

          {/* Market Status */}
          <MarketStatusCard marketStatus={marketStatus} />

          {/* Additional Economic Indicator */}
          {economicIndicators && economicIndicators.length > 0 && (
            <EconomicIndicatorCard
              title={economicIndicators[0].indicator_type}
              value={economicIndicators[0].value}
              unit={economicIndicators[0].unit}
              lastUpdated={economicIndicators[0].date}
              icon={<span className="text-lg">📊</span>}
            />
          )}

          {/* Fallback if no additional indicators */}
          {(!economicIndicators || economicIndicators.length === 0) && (
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="text-center text-gray-500 py-4">
                <p className="text-sm">Additional economic indicators</p>
                <p className="text-xs">Coming soon</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Banking Sector Analysis */}
      <BankingSectorCorrelation />

      {/* Economic Impact Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200 p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-2">Economic Impact on ASX</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <h5 className="font-medium text-gray-800 mb-1">Interest Rate Environment</h5>
            <p className="text-gray-600">
              {rbaCashRate?.rate ? (
                `Current RBA rate of ${rbaCashRate.rate}% ${
                  rbaCashRate.rate > 3 ? 'may pressure' : 'supports'
                } banking sector profitability and consumer spending.`
              ) : (
                'Interest rate impact on banking sector and consumer discretionary stocks.'
              )}
            </p>
          </div>
          <div>
            <h5 className="font-medium text-gray-800 mb-1">Market Outlook</h5>
            <p className="text-gray-600">
              {marketStatus?.is_open ? (
                'Active trading session - monitor real-time price movements and volume patterns.'
              ) : (
                'Market closed - overnight international developments may impact opening prices.'
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EconomicPanel;