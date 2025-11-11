// Dashboard.jsx
import React, { useState } from 'react';
import Sidebar from './dashboard/Sidebar';
import ProductsView from './dashboard/ProductsView';
import OrdersView from './dashboard/OrdersView';
import './dashboard/Dashboard.css';
import ProfileView from './dashboard/ProfileView';


export default function Dashboard() {
  const [view, setView] = useState('products'); // 'products' | 'orders' | 'profile'
  const [selected, setSelected] = useState(null); // produs sau comanda selectată

  return (
    <div className="dashboard-root">
      <Sidebar setView={setView} view={view} />
      <div className="dashboard-content">
        {view === 'products' && <ProductsView onSelect={setSelected} />}
        {view === 'orders' && <OrdersView onSelect={setSelected} />}
        {view === 'profile' && <ProfileView />} {/* ✅ înlocuit */}
      </div>
    </div>
  );
}
