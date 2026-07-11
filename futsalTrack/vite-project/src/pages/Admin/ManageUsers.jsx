import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Button from '../../components/common/Button';

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [roles] = useState(['MEMBER', 'ADMIN_FIELD', 'FINANCE', 'MANAGEMENT', 'SUPER_ADMIN']);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const res = await api.get('/admin/users');
    setUsers(res.data);
  };

  const updateRole = async (userId, newRole) => {
    await api.put(`/admin/users/${userId}/role`, { role: newRole });
    fetchUsers();
  };

  const toggleActive = async (userId, isActive) => {
    await api.put(`/admin/users/${userId}/toggle`, { isActive: !isActive });
    fetchUsers();
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Kelola Pengguna</h1>
      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-100">
            <tr><th className="p-3 text-left">Nama</th><th>Email</th><th>Role</th><th>Status</th><th>Aksi</th></tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} className="border-b">
                <td className="p-3">{user.name}</td>
                <td className="p-3">{user.email}</td>
                <td className="p-3">
                  <select value={user.role} onChange={(e) => updateRole(user.id, e.target.value)} className="border rounded p-1">
                    {roles.map(r => <option key={r}>{r}</option>)}
                  </select>
                </td>
                <td className="p-3">
                  <span className={`px-2 py-1 rounded text-xs ${user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {user.isActive ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td className="p-3">
                  <Button variant="secondary" size="sm" onClick={() => toggleActive(user.id, user.isActive)}>
                    {user.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}