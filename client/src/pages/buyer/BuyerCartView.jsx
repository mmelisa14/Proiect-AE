import React, { useEffect, useState } from "react";
import api from "../../api/api";
import "./Buyer.css";

export default function BuyerCartView() {
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const [shipping, setShipping] = useState(0);
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("cart")) || [];
    setCart(saved);
  }, []);

  useEffect(() => {
    const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    setTotal(subtotal);
    setShipping(subtotal < 1000 && subtotal > 0 ? 20 : 0); // 🚚 transport
  }, [cart]);

  const updateQty = (id, qty, stock) => {
    if (qty > stock) return alert("Stoc insuficient!");
    const updated = cart.map((i) => (i.id === id ? { ...i, quantity: qty } : i));
    setCart(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
  };

  const removeItem = (id) => {
    const updated = cart.filter((i) => i.id !== id);
    setCart(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
  };

  const finalizeOrder = async () => {
    if (!user.address || !user.phone) {
      alert("Adaugă adresa și numărul de telefon în profil!");
      return;
    }

    try {
      const res = await api.post(
        "/orders",
        { items: cart.map((i) => ({ productId: i.id, quantity: i.quantity })) },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(`Comanda a fost plasată cu succes! Total: ${total + shipping} lei`);
      localStorage.removeItem("cart");
      setCart([]);
    } catch (err) {
      console.error("Eroare la finalizare:", err);
      alert("A apărut o eroare la finalizarea comenzii.");
    }
  };

  return (
    <div
      className="buyer-cart-page"
      style={{
        backgroundImage: "url('/images/fundal2.jpeg')",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center center",
        backgroundSize: "cover",
        backgroundAttachment: "fixed",
        minHeight: "100vh",
        padding: "40px",
      }}
    >
      <h2 className="buyer-title">Coșul meu</h2>

      {cart.length === 0 ? (
        <p className="empty-cart">Coșul este gol.</p>
      ) : (
        <>
          <div className="cart-grid">
            {cart.map((item) => (
              <div className="cart-card" key={item.id}>
                <img
                  src={`http://localhost:3000/uploads/products/${item.image}`}
                  alt={item.name}
                />
                <div className="cart-info">
                  <h4>{item.name}</h4>
                  <p>Preț: <strong>{item.price} lei</strong></p>
                  <p>Stoc: {item.stock}</p>
                  <div className="cart-actions">
                    <input
                      type="number"
                      min="1"
                      max={item.stock}
                      value={item.quantity}
                      onChange={(e) =>
                        updateQty(item.id, parseInt(e.target.value), item.stock)
                      }
                    />
                    <button
                      className="btn-remove"
                      onClick={() => removeItem(item.id)}
                    >
                      Șterge
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h3>Rezumat comandă</h3>
            <p>Subtotal: {total} lei</p>
            <p>Transport: {shipping} lei</p>
            <h3>Total: {total + shipping} lei</h3>
            <button className="btn-checkout" onClick={finalizeOrder}>
              Finalizează comanda
            </button>
          </div>
        </>
      )}
    </div>
  );
}
