// ProductForm.jsx
import React, { useState } from 'react';
import api from '../../api/api';

export default function ProductForm({ onCreated, onClose, initial }) {
  const [form, setForm] = useState(initial || { name:'', description:'', price:0, stock:0, imageUrl:'' });
  const token = localStorage.getItem('token');
  if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (initial && initial.id) {
        const res = await api.put(`/seller/products/${initial.id}`, form);
        onCreated && onCreated(res.data.data);
      } else {
        const res = await api.post('/seller/products', form);
        onCreated && onCreated(res.data.data);
      }
    } catch (err) {
      console.error(err);
      alert('Eroare salvare produs');
    }
  };

  return (
    <div className="product-form-card">
      <h3>{initial ? 'Editează produs' : 'Adaugă produs'}</h3>
      <form onSubmit={handleSubmit}>
        <input name="name" value={form.name} onChange={handleChange} placeholder="Nume" required />
        <input name="price" type="number" value={form.price} onChange={handleChange} placeholder="Preț" required />
        <input name="stock" type="number" value={form.stock} onChange={handleChange} placeholder="Stoc" required />
        <input name="imageUrl" value={form.imageUrl} onChange={handleChange} placeholder="URL imagine (opțional)" />
        <textarea name="description" value={form.description} onChange={handleChange} placeholder="Descriere" />
        <div style={{display:'flex', gap:10}}>
          <button className="btn" type="submit">{initial ? 'Salvează' : 'Creează'}</button>
          <button type="button" onClick={onClose} className="btn ghost">Anulează</button>
        </div>
      </form>
    </div>
  );
}
