//test

const express = require("express");
const sequelize = require("./connection");
const { User, Product, Order, OrderItem } = require("./models");
 

const app = express();
app.use(express.json());


sequelize.sync({ alter: true })
  .then(() => console.log("✅ Database synchronized successfully"))
  .catch((err) => console.error("❌ Database sync error:", err));


app.get("/", (req, res) => res.send("Server is running ✅"));


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

module.exports = app;
