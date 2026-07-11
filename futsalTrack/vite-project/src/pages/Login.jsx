import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import api from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [seedStatus, setSeedStatus] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await login(email, password);
      // Redirect based on role
      redirectUser(res.user?.role);
    } catch (err) {
      setError(err.response?.data?.message || 'Login gagal');
    }
  };

  const redirectUser = (role) => {
    if (role === 'SUPER_ADMIN') navigate('/admin/users');
    else if (role === 'ADMIN_FIELD') navigate('/admin/fields');
    else if (role === 'FINANCE') navigate('/finance/reports');
    else if (role === 'MANAGEMENT') navigate('/dashboard');
    else navigate('/fields');
  };

  const handleQuickLogin = async (roleEmail) => {
    setError('');
    try {
      setSeedStatus('Menghubungkan & Seeding Akun Demo...');
      // Pertama, panggil endpoint seed-all untuk menjamin user terbuat
      await api.post('/setup/seed-all');
      setSeedStatus('Seeding Berhasil! Memproses Login...');
      const res = await login(roleEmail, 'admin123');
      redirectUser(res.user?.role);
    } catch (err) {
      console.warn('Seed endpoint error, attempting direct login:', err);
      // Jika seeder error, langsung coba login (mungkin sudah ter-seed)
      try {
        const res = await login(roleEmail, 'admin123');
        redirectUser(res.user?.role);
      } catch (loginErr) {
        setError('Gagal memproses login demo. Silakan cek koneksi database.');
      }
    } finally {
      setSeedStatus('');
    }
  };

  const demoRoles = [
    { name: 'Super Admin', email: 'superadmin@futsal.com', color: 'bg-purple-600 hover:bg-purple-700' },
    { name: 'Admin Lapangan', email: 'adminfield@futsal.com', color: 'bg-blue-600 hover:bg-blue-700' },
    { name: 'Finance Manager', email: 'finance@futsal.com', color: 'bg-emerald-600 hover:bg-emerald-700' },
    { name: 'Management / Owner', email: 'manager@futsal.com', color: 'bg-amber-600 hover:bg-amber-700' },
    { name: 'Member Biasa', email: 'member@futsal.com', color: 'bg-slate-600 hover:bg-slate-700' },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full flex flex-col md:flex-row gap-8 bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
        
        {/* Form Login Manual */}
        <div className="flex-1">
          <h2 className="text-3xl font-extrabold text-gray-900 mb-6 text-center md:text-left">Sign In</h2>
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3 rounded mb-6 text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input 
              label="Alamat Email" 
              name="email" 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              placeholder="nama@email.com"
            />
            <Input 
              label="Password" 
              name="password" 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              placeholder="••••••••"
            />
            <Button type="submit" variant="primary" className="w-full py-3 mt-4 text-base font-semibold">
              Masuk
            </Button>
          </form>
          <p className="mt-6 text-center md:text-left text-sm text-gray-600">
            Belum punya akun? <Link to="/register" className="text-blue-600 font-medium hover:underline">Daftar Member</Link>
          </p>
        </div>

        {/* Divider untuk Desktop */}
        <div className="hidden md:block w-px bg-gray-200 self-stretch"></div>

        {/* Panel Demo Quick Login */}
        <div className="flex-1 bg-gray-50 p-6 rounded-xl border border-gray-100 flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Demo Quick Login</h3>
            <p className="text-sm text-gray-600 mb-6">
              Gunakan panel ini untuk menginisialisasi database dengan 5 akun demo secara otomatis dan masuk dengan role yang diinginkan.
            </p>
            {seedStatus && (
              <div className="bg-blue-50 border-l-4 border-blue-500 text-blue-800 p-3 rounded mb-6 text-sm font-medium animate-pulse">
                ⏳ {seedStatus}
              </div>
            )}
            <div className="space-y-3">
              {demoRoles.map((role) => (
                <button
                  key={role.email}
                  onClick={() => handleQuickLogin(role.email)}
                  disabled={!!seedStatus}
                  className={`w-full text-white px-4 py-3 rounded-lg text-sm font-semibold flex justify-between items-center transition shadow-sm ${role.color} disabled:opacity-50`}
                >
                  <span>{role.name}</span>
                  <span className="text-xs opacity-75 font-normal truncate max-w-[180px] ml-2">{role.email}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="mt-6 text-center">
            <button
              onClick={async () => {
                setError('');
                try {
                  setSeedStatus('Menjalankan seeder database...');
                  await api.post('/setup/seed-all');
                  alert('Database berhasil di-seed dengan data akun demo! Silakan masuk.');
                } catch (err) {
                  setError('Gagal melakukan seeding manual.');
                } finally {
                  setSeedStatus('');
                }
              }}
              className="text-xs text-blue-600 hover:text-blue-800 font-semibold hover:underline"
            >
              ⚙️ Reset & Seed Database Saja
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}