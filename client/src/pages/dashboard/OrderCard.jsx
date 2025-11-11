// OrderCard.jsx
import React, { useState } from 'react';
import api from '../../api/api';

export default function OrderCard({ order, onUpdated }) {
  const [expanded, setExpanded] = useState(false);
  const [status, setStatus] = useState(order.status);

  const changeStatus = async (newStatus) => {
    try {
      const res = await api.put(`/seller/orders/${order.id}/status`, { status: newStatus });
      setStatus(res.data.data.status);
      onUpdated(res.data.data);
    } catch (err) {
      console.error(err);
      alert('Eroare la schimbare stare');
    }
  };

  return (
    <div className="order-card">
      <div className="order-summary" onClick={()=>setExpanded(!expanded)}>
        <img src={order.items[0]?.productSnapshot?.image || '/images/default-product.png'} alt="prod" />
        <div>
          <strong>Comanda #{order.id}</strong>
          <div>Client: {order.user?.name || 'Anonim'}</div>
          <div>Stare: {status}</div>
        </div>
      </div>

      {expanded && (
        <div className="order-details">
          {order.items.map(it => (
            <div key={it.id} className="order-item">
              <img src={it.productSnapshot.image || '/images/default-product.png'} alt="" />
              <div>
                <div>{it.productSnapshot.name}</div>
                <div>Cantitate: {it.quantity}</div>
              </div>
            </div>
          ))}
          <div style={{marginTop:10}}>
            <button className="btn" onClick={()=>changeStatus('processing')}>Processing</button>
            <button className="btn" onClick={()=>changeStatus('shipped')}>Shipped</button>
            <button className="btn" onClick={()=>changeStatus('delivered')}>Delivered</button>
          </div>
        </div>
      )}
    </div>
  );
}
