import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Layout/Navbar';
import Sidebar from './components/Layout/Sidebar';
import HomePage from './pages/HomePage.jsx';
import Login from './pages/Login';
import Register from './pages/Register';
import Fields from './pages/Fields';
import BookingForm from './pages/BookingForm';
import MyBookings from './pages/MyBookings';
import Dashboard from './pages/Dashboard';
import Reports from './pages/Reports';
import ManageFields from './pages/Admin/ManageFields';
import ManageUsers from './pages/Admin/ManageUsers';
import ManagePrices from './pages/Admin/ManagePrices';
import ManageBookings from './pages/Admin/ManageBookings';
import FinancialReports from './pages/Finance/FinancialReports';
import './App.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <div className="flex">
            <Sidebar />
            <main className="flex-1 p-6">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/fields" element={<Fields />} />
                <Route path="/booking" element={<BookingForm />} />
                <Route path="/my-bookings" element={<MyBookings />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/admin/fields" element={<ManageFields />} />
                <Route path="/admin/users" element={<ManageUsers />} />
                <Route path="/admin/prices" element={<ManagePrices />} />
                <Route path="/admin/bookings" element={<ManageBookings />} />
                <Route path="/finance/reports" element={<FinancialReports />} />
              </Routes>
            </main>
          </div>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;