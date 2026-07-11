import React, { useState } from 'react';
import api from '../services/api';
import Button from '../components/common/Button';

export default function Reports() {
  const [type, setType] = useState('booking');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/reports/${type}`);
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Laporan Sistem</h1>
      <div className="flex gap-4 mb-4">
        <select value={type} onChange={(e) => setType(e.target.value)} className="border p-2 rounded">
          <option value="booking">Rekap Booking</option>
          <option value="occupancy">Okupansi Lapangan</option>
          <option value="top-members">Top Member</option>
        </select>
        <Button onClick={fetchReport}>Tampilkan</Button>
      </div>
      {loading && <p>Loading...</p>}
      {!loading && data.length > 0 && (
        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-100">
              <tr>{Object.keys(data[0]).map(key => <th key={key} className="p-2 text-left">{key}</th>)}</tr>
            </thead>
            <tbody>
              {data.map((row, idx) => (
                <tr key={idx} className="border-b">
                  {Object.values(row).map((val, i) => <td key={i} className="p-2">{val}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}