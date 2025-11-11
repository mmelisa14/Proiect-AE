// Sidebar.jsx
import React from 'react';

export default function Sidebar({ setView, view }) {
  return (
    <aside className="dashboard-sidebar">
      <div className="sidebar-title">Dashboard</div>
      <nav>
        <button className={view==='products'?'active':''} onClick={()=>setView('products')}>Produse</button>
        <button className={view==='orders'?'active':''} onClick={()=>setView('orders')}>Comenzi primite</button>
        <button className={view==='profile'?'active':''} onClick={()=>setView('profile')}>Date personale</button>
      </nav>
    </aside>
  );
}
