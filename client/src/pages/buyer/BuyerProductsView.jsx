// client/src/pages/buyer/BuyerProductsView.jsx
import React, { useState, useEffect } from "react";
import api from "../../api/api";
import "./Buyer.css";

export default function BuyerProductsView() {
  const [products, setProducts] = useState([]);
  const [showMessage, setShowMessage] = useState(false);
  const [sortOrder, setSortOrder] = useState(""); // pentru filtrare

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get("/products");
      const available = (res.data.data || []).filter((p) => p.stock > 0);
      setProducts(available);
    } catch (err) {
      console.error("Eroare la preluarea produselor:", err);
    }
  };

  const handleAddToCart = (product) => {
    const existingCart = JSON.parse(localStorage.getItem("cart")) || [];
    const existingItem = existingCart.find((item) => item.id === product.id);

    if (existingItem) {
      if (existingItem.quantity < product.stock) {
        existingItem.quantity += 1;
      } else {
        alert("Stoc insuficient!");
        return;
      }
    } else {
      existingCart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        stock: product.stock,
        quantity: 1,
      });
    }

    localStorage.setItem("cart", JSON.stringify(existingCart));
    setShowMessage(true);
    setTimeout(() => setShowMessage(false), 2000);
  };

  const handleSort = (order) => {
    setSortOrder(order);
    const sorted = [...products].sort((a, b) =>
      order === "asc" ? a.price - b.price : b.price - a.price
    );
    setProducts(sorted);
  };

  return (
    <div
      className="buyer-products-page"
      style={{
        backgroundImage: "url('/images/fundal2.jpeg')",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center center",
        backgroundSize: "cover",
        minHeight: "100vh",
        width: "100%",
        padding: "40px",
      }}
    >
      <div className="buyer-header">
        <h2 className="buyer-title">Produse disponibile</h2>

        <div className="sort-controls">
          <label>Sortează după preț:</label>
          <select
            value={sortOrder}
            onChange={(e) => handleSort(e.target.value)}
          >
            <option value="">Selectează</option>
            <option value="asc">Crescător</option>
            <option value="desc">Descrescător</option>
          </select>
        </div>
      </div>

      <div className="buyer-products-grid">
        {products.length === 0 ? (
          <p>Nu există produse disponibile momentan.</p>
        ) : (
          products.map((product) => (
            <div key={product.id} className="buyer-product-card">
              <img
                src={`http://localhost:3000/uploads/products/${product.image}`}
                alt={product.name}
              />
              <h4>{product.name}</h4>
              <p>{product.price} lei</p>
              <small>Stoc: {product.stock}</small>
              <button
                className="btn-add-cart"
                onClick={() => handleAddToCart(product)}
              >
                Adaugă în coș
              </button>
            </div>
          ))
        )}
      </div>

      {showMessage && (
        <div className="centered-message">
          <div className="message-box">
            <p>Produs adăugat în coș ✅</p>
            <button className="btn-ok" onClick={() => setShowMessage(false)}>
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
