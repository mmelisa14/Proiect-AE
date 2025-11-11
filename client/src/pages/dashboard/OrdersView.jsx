// client/src/pages/dashboard/OrdersView.jsx
import React, { useEffect, useState } from "react";
import api from "../../api/api";
import "./Dashboard.css";

export default function OrdersView() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const token = localStorage.getItem("token");

  if (token) api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get("/orderitems");
      setOrders(res.data.data || []);
      setFilteredOrders(res.data.data || []);
    } catch (err) {
      console.error("Eroare la preluarea comenzilor:", err);
    }
  };

  // ✅ Filtrare după status și dată
  const handleFilter = () => {
    let filtered = [...orders];
    if (statusFilter) {
      filtered = filtered.filter(
        (o) => o.status.toLowerCase() === statusFilter.toLowerCase()
      );
    }
    if (dateFilter) {
      filtered = filtered.filter((o) => o.createdAt.startsWith(dateFilter));
    }
    setFilteredOrders(filtered);
  };

  // ✅ Schimbare status produs comandat
  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await api.put(`/orderitems/${id}/status`, { status: newStatus });
      const updated = res.data.data;

      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status: updated.status } : o))
      );
      setFilteredOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status: updated.status } : o))
      );
    } catch (err) {
      console.error("Eroare la actualizarea stării:", err);
    }
  };

  return (
    <div
      className="dashboard-background"
      style={{
        backgroundImage: "url('/images/vanzator.jpeg')",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right bottom",
        backgroundSize: "contain",
        backgroundAttachment: "fixed",
        minHeight: "100vh",
        backgroundColor: "transparent",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* 🔹 Header cu filtre */}
      <div className="orders-header">
        <h2>Comenzi primite</h2>

        <div className="filters">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Filtrează după status</option>
            <option value="Comandă primită">Comandă primită</option>
            <option value="În procesare">În procesare</option>
            <option value="Trimisă">Trimisă</option>
            <option value="Livrată">Livrată</option>
            <option value="Anulată">Anulată</option>
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />

          <button className="btn-filter" onClick={handleFilter}>
            Caută
          </button>
        </div>
      </div>

      {/* 🔹 Lista comenzilor */}
      <div className="orders-grid">
        {filteredOrders.length === 0 ? (
          <p>Nu există comenzi pentru produsele tale.</p>
        ) : (
          filteredOrders.map((o) => (
            <div key={o.id} className="order-card">
              <img
                src={`http://localhost:3000/uploads/products/${o.productImage}`}
                alt={o.productName}
                className="order-image"
              />
              <h4>{o.productName}</h4>
              <p>
                <b>Client:</b> {o.customerName}
              </p>
              <p>
                <b>Email:</b> {o.customerEmail}
              </p>
              <p>
                <b>Data:</b> {new Date(o.createdAt).toLocaleDateString()}
              </p>

              <div className="order-actions">
                <label>
                  <b>Status:</b>
                </label>
                <select
                  value={o.status}
                  onChange={(e) => handleStatusChange(o.id, e.target.value)}
                >
                  <option value="Comandă primită">Comandă primită</option>
                  <option value="În procesare">În procesare</option>
                  <option value="Trimisă">Trimisă</option>
                  <option value="Livrată">Livrată</option>
                  <option value="Anulată">Anulată</option>
                </select>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
