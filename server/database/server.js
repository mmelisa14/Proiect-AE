const express = require("express");
const sequelize = require("./connection");
const { User, Product, Order, OrderItem } = require("./models");
 // index.js unde ai relațiile

const app = express();
app.use(express.json());

// sincronizare DB
sequelize.sync({ alter: true })
  .then(() => console.log("✅ Database synchronized successfully"))
  .catch((err) => console.error("❌ Database sync error:", err));

// rute de test (temporar)
app.get("/", (req, res) => res.send("Server is running ✅"));

// pornire server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

module.exports = app;
