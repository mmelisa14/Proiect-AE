import React, { useEffect, useState } from "react";
import api from "../../api/api";
import "../dashboard/Dashboard.css";


export default function BuyerOrdersView() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null); // comanda pentru popup
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get("/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data.data || []);
    } catch (err) {
      console.error("Eroare la preluarea comenzilor:", err);
    }
  };

  const openOrderDetails = async (orderId) => {
    try {
      const res = await api.get(`/orderitems/order/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSelectedOrder({ id: orderId, items: res.data.data || [] });
    } catch (err) {
      console.error("Eroare la detalii comandă:", err);
    }
  };

  const closeModal = () => setSelectedOrder(null);

  return (
    <div
      className="buyer-orders"
      style={{
        backgroundColor: "#f4f4f4",
        minHeight: "100vh",
        padding: "40px",
      }}
    >
      <h2 style={{ marginBottom: "20px" }}>🛒 Comenzile mele</h2>

      {orders.length === 0 ? (
        <p>Nu ai comenzi plasate.</p>
      ) : (
        <div className="orders-grid">
          {orders.map((o) => (
            <div key={o.id} className="order-card">
              <h4>Comandă #{o.id}</h4>
              <p>Status: <b>{o.status}</b></p>
              <p>Total: {o.totalPrice} lei</p>
              <small>{new Date(o.createdAt).toLocaleDateString()}</small>

              <button
                className="btn-details"
                onClick={() => openOrderDetails(o.id)}
              >
                Detalii
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 🔹 Modal detalii comandă */}
      {selectedOrder && (
        <div className="order-modal-backdrop" onClick={closeModal}>
          <div
            className="order-modal"
            onClick={(e) => e.stopPropagation()} // previne închiderea la click interior
          >
            <h3>Detalii comandă #{selectedOrder.id}</h3>
            {selectedOrder.items.length === 0 ? (
              <p>Nu există produse în această comandă.</p>
            ) : (
              <ul className="order-items-list">
                {selectedOrder.items.map((item) => (
                  <li key={item.id}>
                    <img
                      src={`http://localhost:3000/uploads/products/${item.productImage}`}
                      alt={item.productName}
                    />
                    <div>
                      <strong>{item.productName}</strong>
                      <p>Cantitate: {item.quantity}</p>
                      <p>Preț: {item.price} lei</p>
                      <p>Status: {item.status}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <button className="btn-close" onClick={closeModal}>
              Închide
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
