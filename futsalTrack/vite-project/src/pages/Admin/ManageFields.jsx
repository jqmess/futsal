import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

const getMediaUrl = (photoUrl) => {
  if (!photoUrl) return 'https://placehold.co/400x200?text=No+Image';
  if (photoUrl.startsWith('http')) return photoUrl;
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
  const domain = baseUrl.replace('/api', '');
  return `${domain}${photoUrl}`;
};

export default function ManageFields() {
  const [fields, setFields] = useState([]);
  const [form, setForm] = useState({
    name: '',
    description: '',
    facilities: '',
    pricePerHour: '',
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchFields();
  }, []);

  const fetchFields = async () => {
    const res = await api.get('/fields');
    setFields(res.data);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('Ukuran file maksimal 2MB');
        return;
      }
      setSelectedFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('description', form.description);
    formData.append('facilities', form.facilities);
    formData.append('pricePerHour', form.pricePerHour);
    if (selectedFile) {
      formData.append('photo', selectedFile);
    }
    try {
      if (editingId) {
        await api.put(`/admin/fields/${editingId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post('/admin/fields', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      resetForm();
      fetchFields();
    } catch (error) {
      console.error(error);
      alert('Gagal menyimpan lapangan');
    }
  };

  const handleEdit = (field) => {
    setForm({
      name: field.name,
      description: field.description || '',
      facilities: field.facilities || '',
      pricePerHour: field.pricePerHour,
    });
    setEditingId(field.id);
    if (field.photoUrl) {
      setImagePreview(getMediaUrl(field.photoUrl));
    } else {
      setImagePreview(null);
    }
    setSelectedFile(null);
  };

  const handleDelete = async (id) => {
    if (confirm('Hapus lapangan?')) {
      try {
        await api.delete(`/admin/fields/${id}`);
        fetchFields();
      } catch (error) {
        alert('Gagal menghapus lapangan');
      }
    }
  };

  const resetForm = () => {
    setForm({ name: '', description: '', facilities: '', pricePerHour: '' });
    setEditingId(null);
    setSelectedFile(null);
    setImagePreview(null);
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Kelola Lapangan</h1>
      <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6">
        <h2 className="font-semibold mb-2">{editingId ? 'Edit' : 'Tambah'} Lapangan</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Nama Lapangan" name="name" value={form.name} onChange={handleChange} required />
          <Input label="Harga per Jam" name="pricePerHour" type="number" value={form.pricePerHour} onChange={handleChange} required />
          <Input label="Deskripsi" name="description" value={form.description} onChange={handleChange} />
          <Input label="Fasilitas" name="facilities" value={form.facilities} onChange={handleChange} />

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Foto Lapangan</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full px-3 py-2 border rounded-md"
            />
            {imagePreview && (
              <div className="mt-2">
                <img src={imagePreview} alt="Preview" className="w-32 h-32 object-cover rounded" />
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setImagePreview(null);
                  }}
                  className="text-red-500 text-sm mt-1"
                >
                  Hapus gambar
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="mt-4 space-x-2">
          <Button type="submit">{editingId ? 'Update' : 'Simpan'}</Button>
          {editingId && <Button type="button" variant="secondary" onClick={resetForm}>Batal</Button>}
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {fields.map(field => (
          <div key={field.id} className="border rounded p-4 shadow bg-white">
            <img
              src={getMediaUrl(field.photoUrl)}
              alt={field.name}
              className="w-full h-40 object-cover rounded mb-2"
              onError={(e) => { e.target.src = 'https://placehold.co/400x200?text=No+Image'; }}
            />
            <h3 className="font-bold">{field.name}</h3>
            <p className="text-sm text-gray-600">Rp {field.pricePerHour.toLocaleString()}/jam</p>
            <div className="mt-2 flex justify-between">
              <Button variant="secondary" onClick={() => handleEdit(field)}>Edit</Button>
              <Button variant="danger" onClick={() => handleDelete(field.id)}>Hapus</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}