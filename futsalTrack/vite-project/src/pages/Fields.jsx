import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const getMediaUrl = (photoUrl) => {
  if (!photoUrl) return 'https://placehold.co/400x200?text=No+Image';
  if (photoUrl.startsWith('http')) return photoUrl;
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
  const domain = baseUrl.replace('/api', '');
  return `${domain}${photoUrl}`;
};

export default function Fields() {
  const [fields, setFields] = useState([]);
  const [selectedField, setSelectedField] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchFields();
  }, []);

  useEffect(() => {
    if (selectedField) {
      fetchAvailability();
    }
  }, [selectedField, selectedDate]);

  const fetchFields = async () => {
    const res = await api.get('/fields');
    setFields(res.data);
    if (res.data.length) setSelectedField(res.data[0]);
  };

  const fetchAvailability = async () => {
    const res = await api.get(`/fields/availability?fieldId=${selectedField.id}&date=${selectedDate}`);
    setAvailability(res.data);
  };

  const handleBook = (hour) => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate('/booking', { state: { field: selectedField, date: selectedDate, startHour: hour, price: selectedField.pricePerHour } });
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Pilih Lapangan Futsal</h1>
      <div className="grid md:grid-cols-4 gap-4 mb-8">
        {fields.map(field => (
          <div
            key={field.id}
            className={`border rounded-lg p-4 cursor-pointer ${selectedField?.id === field.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
            onClick={() => setSelectedField(field)}
          >
            <img
              src={getMediaUrl(field.photoUrl)}
              alt={field.name}
              className="w-full h-32 object-cover rounded mb-2"
              onError={(e) => { e.target.src = 'https://placehold.co/400x200?text=No+Image'; }}
            />
            <h3 className="font-bold">{field.name}</h3>
            <p>Rp {field.pricePerHour.toLocaleString()}/jam</p>
          </div>
        ))}
      </div>

      {selectedField && (
        <div>
          <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="border p-2 rounded mb-4" />
          <div className="grid grid-cols-5 gap-2">
            {availability.map(slot => (
              <button
                key={slot.hour}
                disabled={!slot.isAvailable}
                onClick={() => handleBook(slot.hour)}
                className={`p-2 rounded ${slot.isAvailable ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-gray-300 cursor-not-allowed'}`}
              >
                {slot.hour}:00 - {slot.hour+1}:00
                {slot.isAvailable && <span className="block text-sm">Rp {slot.pricePerHour.toLocaleString()}</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}