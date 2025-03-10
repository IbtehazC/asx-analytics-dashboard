import React from 'react';
import Header from '../Common/Header';
import Footer from '../Common/Footer';

const MainLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1 container-responsive py-6">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;