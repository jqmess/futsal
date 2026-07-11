import React, { useState } from 'react';
import api from '../../services/api';
import Button from '../../components/common/Button';

export default function FinancialReports() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [report, setReport] = useState(null);

  const generateReport = async () => {
    const res = await api.get('/reports/financial', { params: { startDate, endDate } });
    setReport(res.data);
  };

  const exportExcel = async () => {
    const res = await api.get('/reports/export-excel', { params: { startDate, endDate }, responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'laporan_keuangan.xlsx');
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Laporan Keuangan</h1>
      <div className="bg-white p-4 rounded shadow mb-6">
        <div className="flex gap-4 items-end">
          <div>
            <label className="block">Dari Tanggal</label>
            <input type="date" className="border p-2" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div>
            <label className="block">Sampai Tanggal</label>
            <input type="date" className="border p-2" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
          <Button onClick={generateReport}>Tampilkan</Button>
          <Button onClick={exportExcel} variant="success">Export Excel</Button>
        </div>
      </div>
      {report && (
        <div className="bg-white p-4 rounded shadow">
          <h2 className="font-bold">Ringkasan</h2>
          <p>Total Pendapatan: Rp {report.totalRevenue?.toLocaleString()}</p>
          <p>Total Booking: {report.totalBookings}</p>
          <p>Pembayaran Sukses: {report.successfulPayments}</p>
          <p>Refund: Rp {report.totalRefund?.toLocaleString()}</p>
        </div>
      )}
    </div>
  );
}