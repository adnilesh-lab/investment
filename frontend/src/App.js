import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import Dashboard from './components/Dashboard';
import AddInvestment from './components/AddInvestment';
import ViewInvestments from './components/ViewInvestments';
import FamilyMembers from './components/FamilyMembers';
import Navigation from './components/Navigation';
import './App.css';

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
          <Navigation />
          <main className="container mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/add-investment" element={<AddInvestment />} />
              <Route path="/investments" element={<ViewInvestments />} />
              <Route path="/family-members" element={<FamilyMembers />} />
            </Routes>
          </main>
          <Toaster position="top-right" />
        </div>
      </BrowserRouter>
    </div>
  );
}

export default App;