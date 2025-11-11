import React, { useState } from "react";
import BuyerSidebar from "./BuyerSidebar";
import BuyerProductsView from "./BuyerProductsView";
import BuyerCartView from "./BuyerCartView";
import BuyerOrdersView from "./BuyerOrdersView";
import BuyerProfileView from "./BuyerProfileView";
import "./Buyer.css";

export default function BuyerD() {
  const [view, setView] = useState("products");

  return (
    <div className="buyer-dashboard">
      <BuyerSidebar setView={setView} view={view} />
      <div className="buyer-content">
        {view === "products" && <BuyerProductsView />}
        {view === "cart" && <BuyerCartView />}
        {view === "orders" && <BuyerOrdersView />}
        {view === "profile" && <BuyerProfileView />}
      </div>
    </div>
  );
}
