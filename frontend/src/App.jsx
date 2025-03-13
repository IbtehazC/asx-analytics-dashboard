import React from 'react';
import MainLayout from './components/Layout/MainLayout';
import Dashboard from './components/Dashboard/Dashboard';
import ErrorBoundary from './components/Common/ErrorBoundary';

function App() {
  return (
    <div className="App">
      <ErrorBoundary>
        <MainLayout>
          <ErrorBoundary>
            <Dashboard />
          </ErrorBoundary>
        </MainLayout>
      </ErrorBoundary>
    </div>
  );
}

export default App;