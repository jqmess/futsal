import React, { useState, useEffect } from 'react';
import api from '../services/api';
import StatsCard from '../components/Dashboard/StatsCard';
import BookingChart from '../components/Dashboard/BookingChart';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function Dashboard() {
  const [stats, setStats] = useState({ totalBookings: 0, totalRevenue: 0, occupancy: 0, activeFields: 0 });
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const [statsRes, chartRes] = await Promise.all([
        api.get('/reports/dashboard-stats'),
        api.get('/reports/daily-booking?days=7')
      ]);
      setStats(statsRes.data);
      setChartData(chartRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Dashboard Manajemen</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Total Booking" value={stats.totalBookings} icon="📅" color="blue" />
        <StatsCard title="Pendapatan" value={`Rp ${stats.totalRevenue?.toLocaleString()}`} icon="💰" color="green" />
        <StatsCard title="Okupansi" value={`${stats.occupancy}%`} icon="🏟️" color="yellow" />
        <StatsCard title="Lapangan Aktif" value={stats.activeFields} icon="⚽" color="blue" />
      </div>
      <div className="bg-white p-4 rounded shadow">
        <h2 className="text-xl font-semibold mb-4">Trend Booking & Pendapatan (7 hari)</h2>
        <BookingChart data={chartData} />
      </div>
    </div>
  );
}