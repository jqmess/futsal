import React from 'react';
import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-4">
      {/* Hero Section dengan Background Gambar Lokal */}
      <div 
        className="relative rounded-3xl shadow-xl mb-12 text-center text-white overflow-hidden"
        style={{
          backgroundImage: 'url("/images/futsal-1.jpeg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          minHeight: '500px',
        }}
      >
        {/* Overlay gradien biru agar teks terbaca */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/70 via-blue-800/60 to-indigo-900/70"></div>
        
        {/* Konten di atas overlay */}
        <div className="relative z-10 flex flex-col items-center justify-center min-h-[500px] p-12">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 drop-shadow-lg">⚽ Futsal Booking</h1>
          <p className="text-xl md:text-2xl mb-8 drop-shadow">Pesan lapangan futsal dengan mudah, cepat, dan transparan</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/fields"
              className="bg-white text-blue-800 px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition shadow"
            >
              🏟️ Lihat Lapangan
            </Link>
            <Link
              to="/register"
              className="bg-blue-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-blue-700 transition shadow"
            >
              ✨ Daftar Member
            </Link>
          </div>
        </div>
      </div>

      {/* Feature Cards - semua biru solid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 my-12">
        <div className="bg-blue-700 p-6 rounded-2xl shadow text-white hover:shadow-lg transition transform hover:-translate-y-1">
          <div className="text-5xl mb-4">📅</div>
          <h3 className="text-2xl font-bold mb-2">Booking Real-time</h3>
          <p>Lihat ketersediaan lapangan secara langsung, hindari double booking.</p>
        </div>
        <div className="bg-blue-600 p-6 rounded-2xl shadow text-white hover:shadow-lg transition transform hover:-translate-y-1">
          <div className="text-5xl mb-4">💳</div>
          <h3 className="text-2xl font-bold mb-2">Pembayaran Online</h3>
          <p>Bayar dengan Midtrans, Xendit, atau transfer bank.</p>
        </div>
        <div className="bg-blue-500 p-6 rounded-2xl shadow text-white hover:shadow-lg transition transform hover:-translate-y-1">
          <div className="text-5xl mb-4">📊</div>
          <h3 className="text-2xl font-bold mb-2">Laporan Lengkap</h3>
          <p>Pantau pendapatan, okupansi, dan tren booking.</p>
        </div>
        <div className="bg-blue-400 p-6 rounded-2xl shadow text-white hover:shadow-lg transition transform hover:-translate-y-1">
          <div className="text-5xl mb-4">🔔</div>
          <h3 className="text-2xl font-bold mb-2">Notifikasi Otomatis</h3>
          <p>Email & SMS reminder untuk member.</p>
        </div>
      </div>

      {/* CTA Section */}
      <div className="relative bg-gradient-to-r from-blue-800 to-blue-900 rounded-3xl shadow-xl p-12 text-center text-white mt-12 overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full opacity-20 blur-2xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500 rounded-full opacity-20 blur-2xl"></div>
        <div className="relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Siap bermain futsal?</h2>
          <p className="text-lg mb-6">Daftar sekarang dan nikmati kemudahan booking lapangan favorit Anda.</p>
          <Link
            to="/register"
            className="inline-block bg-white text-blue-900 px-10 py-4 rounded-full font-bold text-lg shadow hover:bg-gray-100 transition"
          >
            🚀 Daftar Sekarang
          </Link>
        </div>
      </div>
    </div>
  );
}