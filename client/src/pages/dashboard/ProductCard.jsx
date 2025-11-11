// ProductCard.jsx
import React, { useState } from 'react';
import api from '../../api/api';
import ProductForm from './ProductForm';

export default function ProductCard({ product, onSelect, onUpdated, onDeleted }) {
  const [editing, setEditing] = useState(false);

  const handleDelete = async () => {
    if (!confirm('Ștergi produsul?')) return;
    try {
      await api.delete(`/seller/products/${product.id}`);
      onDeleted(product.id);
    } catch (err) {
      console.error(err);
      alert('Eroare la ștergere');
    }
  };

  return (
    <div className="product-card">
      <img src={product.image || '/images/default-product.png'} alt={product.name} />
      <div className="product-info">
        <h4>{product.name}</h4>
        <p>{product.description?.slice(0,80)}</p>
        <div className="product-meta">
          <span>Preț: {product.price} </span>
          <span>Stoc: {product.stock}</span>
        </div>
        <div className="product-actions">
          <button className="btn small" onClick={()=>onSelect(product)}>Detalii</button>
          <button className="btn small" onClick={()=>setEditing(true)}>Editează</button>
          <button className="btn small danger" onClick={handleDelete}>Șterge</button>
        </div>
      </div>

      {editing && <ProductForm initial={product} onCreated={(p)=>{onUpdated(p); setEditing(false);}} onClose={()=>setEditing(false)} />}
    </div>
  );
}
