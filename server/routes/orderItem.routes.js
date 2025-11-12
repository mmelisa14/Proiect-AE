// server/routes/orderItem.routes.js
const express = require("express");
const { verifyToken } = require("../middleware/authMiddleware");
const { OrderItem, Product, Order, User } = require("../database/models");

const router = express.Router();

/* ================================
Toate comenzile pentru vânzător (OrderItems)
================================ */
router.get("/", verifyToken, async (req, res) => {
  try {
    const sellerId = req.userId;

    const items = await OrderItem.findAll({
      include: [
        {
          model: Product,
          where: { createdBy: sellerId },
          attributes: ["id", "name", "image", "price"],
        },
        {
          model: Order,
          include: [{ model: User, attributes: ["id", "name", "email"] }],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    const formatted = items.map((item) => ({
      id: item.id,
      productName: item.Product.name,
      productImage: item.Product.image,
      quantity: item.quantity,
      price: item.price,
      status: item.status,
      createdAt: item.createdAt,
      customerName: item.Order?.User?.name || "Client necunoscut",
      customerEmail: item.Order?.User?.email || "N/A",
    }));

    res.status(200).json({ success: true, data: formatted });
  } catch (err) {
    console.error("Eroare la preluarea comenzilor vânzătorului:", err);
    res.status(500).json({
      success: false,
      message: "Eroare la preluarea comenzilor pentru vânzător.",
    });
  }
});

/* ================================
Actualizare status pentru produsul comandat
================================ */
router.put("/:id/status", verifyToken, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = [
      "Comandă primită",
      "În procesare",
      "Trimisă",
      "Livrată",
      "Anulată",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Status invalid" });
    }

    const item = await OrderItem.findByPk(req.params.id, {
      include: [{ model: Product }],
    });

    if (!item || item.Product.createdBy !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "Nu poți modifica acest produs comandat.",
      });
    }

    // Actualizează produsul comandat
    await item.update({ status });

    // După actualizarea unui OrderItem:
    const updatedItem = await OrderItem.findByPk(req.params.id, { include: [Product] });
    const orderId = updatedItem.orderId;

    // Verifică toate produsele din comanda respectivă
    const items = await OrderItem.findAll({ where: { orderId } });
    const allStatuses = items.map((i) => i.status);

    

if (allStatuses.every((s) => s === "Livrată")) {
  await Order.update({ status: "Livrată" }, { where: { id: orderId } });
} else if (allStatuses.every((s) => s === "Trimisă")) {
  await Order.update({ status: "Trimisă" }, { where: { id: orderId } });
} else if (allStatuses.every((s) => s === "În procesare")) {
  await Order.update({ status: "În procesare" }, { where: { id: orderId } });
} else if (allStatuses.every((s) => s === "Anulată")) {
  await Order.update({ status: "Anulată" }, { where: { id: orderId } });
} else {
  await Order.update({ status: "Comandă primită" }, { where: { id: orderId } });
}


    // ✅ Trimitem răspunsul final
    res.status(200).json({ success: true, message: "Status actualizat.", data: item });
  } catch (err) {
    console.error("Eroare la actualizarea statusului:", err);
    res.status(500).json({ success: false, message: "Eroare la actualizare." });
  }
});
// 🟢 Obține toate produsele dintr-o comandă
router.get("/order/:orderId", verifyToken, async (req, res) => {
  try {
    const { orderId } = req.params;

    const items = await OrderItem.findAll({
      where: { orderId },
      include: [
        { model: Product, attributes: ["name", "image", "price"] },
      ],
    });

    const data = items.map((i) => ({
      id: i.id,
      productName: i.Product.name,
      productImage: i.Product.image,
      price: i.Product.price,
      quantity: i.quantity,
      status: i.status,
    }));

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.error("Eroare la detalii comandă:", err);
    res.status(500).json({ success: false, message: "Eroare la detalii comandă" });
  }
});



module.exports = router;
