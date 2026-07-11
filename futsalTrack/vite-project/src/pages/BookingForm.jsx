import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Button from '../components/common/Button';

export default function BookingForm() {
  const { state } = useLocation();
  const { field, date, startHour, price } = state;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const endHour = startHour + 1;
  const totalPrice = price;

  const handleBooking = async () => {
    setLoading(true);
    try {
      await api.post('/bookings', {
        fieldId: field.id,
        date,
        startHour,
        endHour
      });
      alert('Booking berhasil! Silakan lanjutkan pembayaran.');
      navigate('/my-bookings');
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal booking');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-lg">
      <h1 className="text-2xl font-bold mb-4">Konfirmasi Booking</h1>
      <div className="bg-white shadow rounded p-6">
        <p><strong>Lapangan:</strong> {field.name}</p>
        <p><strong>Tanggal:</strong> {date}</p>
        <p><strong>Jam:</strong> {startHour}:00 - {endHour}:00</p>
        <p><strong>Total Harga:</strong> Rp {totalPrice.toLocaleString()}</p>
        <Button onClick={handleBooking} disabled={loading} className="w-full mt-4">
          {loading ? 'Memproses...' : 'Konfirmasi & Lanjut Bayar'}
        </Button>
      </div>
    </div>
  );
}