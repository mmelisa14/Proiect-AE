import React from "react";

export default function BuyerSidebar({ setView, view }) {
  return (
    <div className="buyer-sidebar">
      <h2>Magazin</h2>
      <button className={view === "products" ? "active" : ""} onClick={() => setView("products")}>Produse</button>
      <button className={view === "cart" ? "active" : ""} onClick={() => setView("cart")}>Coș</button>
      <button className={view === "orders" ? "active" : ""} onClick={() => setView("orders")}>Comenzi</button>
      <button className={view === "profile" ? "active" : ""} onClick={() => setView("profile")}>Date personale</button>
    </div>
  );
}
