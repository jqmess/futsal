import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar() {
  const { user } = useAuth();

  // Jika tidak login atau role adalah MEMBER, jangan tampilkan sidebar
  if (!user || user.role === 'MEMBER') {
    return null;
  }

  // Tentukan links berdasarkan role user
  const allLinks = [
    { to: '/dashboard', label: '📈 Dashboard Utama', roles: ['SUPER_ADMIN', 'FINANCE', 'MANAGEMENT'] },
    { to: '/admin/bookings', label: '📅 Kelola Booking', roles: ['SUPER_ADMIN', 'ADMIN_FIELD', 'FINANCE'] },
    { to: '/admin/fields', label: '🏟️ Kelola Lapangan', roles: ['SUPER_ADMIN', 'ADMIN_FIELD'] },
    { to: '/admin/prices', label: '💰 Kelola Harga', roles: ['SUPER_ADMIN', 'ADMIN_FIELD'] },
    { to: '/admin/users', label: '👥 Kelola Pengguna', roles: ['SUPER_ADMIN'] },
    { to: '/finance/reports', label: '💵 Laporan Keuangan', roles: ['SUPER_ADMIN', 'FINANCE'] },
    { to: '/reports', label: '📊 Laporan Sistem', roles: ['SUPER_ADMIN', 'FINANCE', 'MANAGEMENT'] },
  ];

  // Filter links yang boleh dilihat oleh role user saat ini
  const links = allLinks.filter(link => link.roles.includes(user.role));

  return (
    <aside className="w-64 bg-gray-800 text-white min-h-screen p-4 flex-shrink-0 shadow-lg">
      <div className="mb-6 px-4 py-2 border-b border-gray-700">
        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Navigasi Staf</p>
        <p className="text-sm font-bold text-blue-400 truncate">{user.role}</p>
      </div>
      <nav className="space-y-2">
        {links.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `block px-4 py-3 rounded-lg font-medium transition hover:bg-gray-700 hover:text-white ${
                isActive ? 'bg-blue-600 text-white shadow-md' : 'text-gray-300'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}