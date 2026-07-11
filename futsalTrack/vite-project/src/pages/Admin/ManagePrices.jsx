import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Button from '../../components/common/Button';

export default function ManagePrices() {
  const [fields, setFields] = useState([]);
  const [selectedField, setSelectedField] = useState(null);
  const [pricePerHour, setPricePerHour] = useState('');

  useEffect(() => {
    fetchFields();
  }, []);

  const fetchFields = async () => {
    const res = await api.get('/fields');
    setFields(res.data);
    if (res.data.length) setSelectedField(res.data[0]);
  };

  const updatePrice = async () => {
    await api.put(`/admin/fields/${selectedField.id}/price`, { pricePerHour: parseFloat(pricePerHour) });
    alert('Harga diperbarui');
    fetchFields();
  };

  if (!selectedField) return <div>Loading...</div>;

  return (
    <div className="container mx-auto p-4 max-w-md">
      <h1 className="text-2xl font-bold mb-4">Atur Tarif per Jam</h1>
      <div className="bg-white p-4 rounded shadow">
        <label className="block mb-2">Pilih Lapangan</label>
        <select className="border p-2 w-full mb-4" value={selectedField.id} onChange={(e) => setSelectedField(fields.find(f => f.id === e.target.value))}>
          {fields.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
        <label className="block mb-2">Harga per Jam (Rp)</label>
        <input type="number" className="border p-2 w-full mb-4" value={pricePerHour || selectedField.pricePerHour} onChange={(e) => setPricePerHour(e.target.value)} />
        <Button onClick={updatePrice}>Simpan Harga</Button>
      </div>
    </div>
  );
}