// server/index.js
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const morgan = require("morgan");
const path = require("path");
const sequelize = require("./database/connection");

const { User, Product, Order, OrderItem } = require("./database/models");

// Import rute
const authRoutes = require("./routes/auth.routes");
const productRoutes = require("./routes/product.routes");
const userRoutes = require("./routes/user.routes");
const orderRoutes = require("./routes/order.routes");
const orderItemRoutes = require("./routes/orderItem.routes");
const sellerRoutes = require("./routes/seller.routes");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware global
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

// 🔹 Servire fișiere statice (imagini încărcate)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/orderitems", orderItemRoutes);

// 🔹 Rute API
app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/products", productRoutes);
app.use("/orders", orderRoutes);
app.use("/orderitems", orderItemRoutes);
app.use("/seller", sellerRoutes);

// 🔹 Rută test
app.get("/", (req, res) => {
  res.status(200).json({ message: "Hello from Proiect AE backend 🚀" });
});

// 🔹 Pornire server (fără să modifice tabelele)
app.listen(PORT, async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connected successfully.");

    // ❌ Am scos complet sync() ca să nu modifice structura tabelelor
    console.log("✅ Tabelele existente au fost păstrate (fără rescriere).");

    console.log(`🚀 Server running at http://localhost:${PORT}`);
  } catch (error) {
    console.error("❌ Database connection failed:", error);
  }
});
