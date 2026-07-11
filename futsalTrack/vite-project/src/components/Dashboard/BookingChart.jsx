import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function BookingChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="bookings" stroke="#3b82f6" name="Jumlah Booking" />
        <Line type="monotone" dataKey="revenue" stroke="#10b981" name="Pendapatan (Rp)" />
      </LineChart>
    </ResponsiveContainer>
  );
}