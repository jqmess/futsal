import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Button from '../../components/common/Button';

export default function ManageBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings');
      setBookings(res.data);
    } catch (err) {
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (bookingId) => {
    if (window.confirm('Apakah Anda yakin ingin mengonfirmasi pembayaran untuk booking ini?')) {
      try {
        await api.put(`/bookings/${bookingId}/confirm`);
        alert('Booking berhasil dikonfirmasi!');
        fetchBookings();
      } catch (err) {
        alert(err.response?.data?.message || 'Gagal mengonfirmasi booking');
      }
    }
  };

  const handleCancel = async (bookingId) => {
    const reason = window.prompt('Masukkan alasan pembatalan:', 'Dibatalkan oleh Admin');
    if (reason !== null) {
      try {
        await api.put(`/bookings/${bookingId}/cancel`, { reason });
        alert('Booking berhasil dibatalkan!');
        fetchBookings();
      } catch (err) {
        alert(err.response?.data?.message || 'Gagal membatalkan booking');
      }
    }
  };

  // Filter & Search logic
  const filteredBookings = bookings.filter(booking => {
    const matchesStatus = filterStatus === 'ALL' || booking.status === filterStatus;
    const userName = booking.User?.name?.toLowerCase() || '';
    const userEmail = booking.User?.email?.toLowerCase() || '';
    const fieldName = booking.Field?.name?.toLowerCase() || '';
    const matchesSearch = userName.includes(searchTerm.toLowerCase()) || 
                          userEmail.includes(searchTerm.toLowerCase()) ||
                          fieldName.includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'CONFIRMED':
        return <span className="bg-green-100 text-green-800 text-xs px-2.5 py-1 rounded-full font-bold border border-green-200">CONFIRMED</span>;
      case 'PAID':
        return <span className="bg-blue-100 text-blue-800 text-xs px-2.5 py-1 rounded-full font-bold border border-blue-200">PAID</span>;
      case 'PENDING_PAYMENT':
        return <span className="bg-yellow-100 text-yellow-800 text-xs px-2.5 py-1 rounded-full font-bold border border-yellow-200">PENDING</span>;
      case 'CANCELLED':
        return <span className="bg-red-100 text-red-800 text-xs px-2.5 py-1 rounded-full font-bold border border-red-200">CANCELLED</span>;
      default:
        return <span className="bg-gray-100 text-gray-800 text-xs px-2.5 py-1 rounded-full font-bold border border-gray-200">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Kelola Booking Lapangan</h1>

      {/* Control Panel: Search & Filter */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="w-full md:w-72">
          <input
            type="text"
            placeholder="Cari nama, email, atau lapangan..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
          {['ALL', 'PENDING_PAYMENT', 'PAID', 'CONFIRMED', 'CANCELLED'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                filterStatus === status
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {status === 'ALL' ? 'Semua' : status === 'PENDING_PAYMENT' ? 'Pending' : status}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings List/Table */}
      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Pelanggan</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Lapangan</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Jadwal Main</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Total Harga</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Aksi</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                    Tidak ada data booking yang cocok.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-gray-900">{booking.User?.name || 'Guest'}</div>
                      <div className="text-xs text-gray-500">{booking.User?.email || '-'}</div>
                      <div className="text-xs text-gray-400">{booking.User?.phone || '-'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">{booking.Field?.name || 'Lapangan'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {new Date(booking.playDate).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </div>
                      <div className="text-xs font-medium text-blue-600">
                        {booking.startHour}:00 - {booking.endHour}:00
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                      Rp {booking.totalPrice?.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(booking.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium space-x-2">
                      {(booking.status === 'PAID' || booking.status === 'PENDING_PAYMENT') && (
                        <button
                          onClick={() => handleConfirm(booking.id)}
                          className="bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-sm"
                        >
                          ✓ Konfirmasi
                        </button>
                      )}
                      {booking.status !== 'CANCELLED' && booking.status !== 'CONFIRMED' && (
                        <button
                          onClick={() => handleCancel(booking.id)}
                          className="border border-red-200 hover:bg-red-50 text-red-600 px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                        >
                          Batalkan
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
