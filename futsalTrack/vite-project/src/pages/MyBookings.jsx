import React, { useState, useEffect } from 'react';
import api from '../services/api';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await api.get('/bookings/my-bookings');
      setBookings(res.data);
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (bookingId) => {
    if (window.confirm('Yakin ingin membatalkan booking ini?')) {
      try {
        await api.put(`/bookings/${bookingId}/cancel`, { reason: 'Dibatalkan oleh pengguna' });
        fetchBookings();
      } catch (err) {
        alert(err.response?.data?.message || 'Gagal membatalkan booking');
      }
    }
  };

  const handleSimulatePayment = async (bookingId) => {
    setPayingId(bookingId);
    try {
      // 1. Buat transaksi pembayaran di backend
      const transRes = await api.post('/payments/create-transaction', {
        bookingId,
        paymentMethod: 'midtrans'
      });
      
      const { transactionId } = transRes.data.payment;
      
      // 2. Simulasikan webhook dari Payment Gateway untuk merubah status menjadi PAID
      await api.post('/payments/webhook', {
        transactionId,
        status: 'success'
      });

      alert('Pembayaran simulasi berhasil diproses! Status booking sekarang: PAID. Menunggu konfirmasi admin.');
      fetchBookings();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Gagal memproses simulasi pembayaran');
    } finally {
      setPayingId(null);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'PAID':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'PENDING_PAYMENT':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Riwayat Booking Saya</h1>
      
      {bookings.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
          <p className="text-gray-500 text-lg">Anda belum melakukan booking lapangan apapun.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {bookings.map(booking => (
            <div key={booking.id} className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-lg transition">
              <div className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <h3 className="text-xl font-bold text-gray-900">{booking.Field?.name || 'Lapangan'}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadgeClass(booking.status)}`}>
                      {booking.status}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>📅 <strong>Tanggal Main:</strong> {new Date(booking.playDate).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    <p>⏰ <strong>Waktu/Jam:</strong> {booking.startHour}:00 - {booking.endHour}:00 ({booking.endHour - booking.startHour} jam)</p>
                    <p>💰 <strong>Total Harga:</strong> <span className="font-semibold text-blue-600">Rp {booking.totalPrice?.toLocaleString()}</span></p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 w-full md:w-auto">
                  {booking.status === 'PENDING_PAYMENT' && (
                    <>
                      <button 
                        onClick={() => handleSimulatePayment(booking.id)}
                        disabled={payingId !== null}
                        className="flex-1 md:flex-none bg-green-500 hover:bg-green-600 text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow transition disabled:opacity-50"
                      >
                        {payingId === booking.id ? 'Memproses...' : '💵 Bayar (Simulasi)'}
                      </button>
                      <button 
                        onClick={() => cancelBooking(booking.id)}
                        disabled={payingId !== null}
                        className="flex-1 md:flex-none border border-red-200 hover:bg-red-50 text-red-600 px-5 py-2.5 rounded-lg text-sm font-semibold transition"
                      >
                        Batalkan
                      </button>
                    </>
                  )}
                  {booking.status === 'PAID' && (
                    <span className="text-xs text-gray-500 italic">Menunggu konfirmasi verifikasi pembayaran oleh admin...</span>
                  )}
                </div>

              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}