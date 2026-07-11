import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="text-xl font-bold">⚽ Futsal Booking</Link>
        <div className="space-x-4">
          <Link to="/" className="hover:underline">Lapangan</Link>
          {user && (
            <>
              <Link to="/my-bookings" className="hover:underline">Booking Saya</Link>
              {(user.role === 'MANAGEMENT' || user.role === 'SUPER_ADMIN' || user.role === 'FINANCE') && (
                <Link to="/dashboard" className="hover:underline">Dashboard</Link>
              )}
              {(user.role === 'ADMIN_FIELD' || user.role === 'SUPER_ADMIN') && (
                <Link to="/admin/fields" className="hover:underline">Kelola Lapangan</Link>
              )}
            </>
          )}
          {user ? (
            <div className="inline-block">
              <span className="mr-2">Halo, {user.name}</span>
              <button onClick={handleLogout} className="bg-red-500 px-3 py-1 rounded">Logout</button>
            </div>
          ) : (
            <>
              <Link to="/login" className="hover:underline">Login</Link>
              <Link to="/register" className="hover:underline">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}