const express = require("express");
const bcrypt = require("bcrypt");

const { verifyToken } = require("../middleware/authMiddleware");
const { User, Order } = require("../database/models");

const router = express.Router();

/* ================================
   1️⃣ Creare utilizator (Register)
================================ */
router.post("/", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Utilizatorul există deja!",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "cumparator",
    });

    delete user.dataValues.password;

    res.status(201).json({
      success: true,
      message: "Cont creat cu succes!",
      data: user,
    });
  } catch (err) {
    console.error("❌ Eroare la creare cont:", err);
    res.status(500).json({
      success: false,
      message: "Eroare server la creare cont.",
    });
  }
});

/* ================================
   2️⃣ Obține toți utilizatorii (admin)
================================ */
router.get("/", verifyToken, async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ["password"] },
    });
    res.status(200).json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Eroare la preluarea utilizatorilor",
      error: err.message,
    });
  }
});


router.get("/:id", verifyToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ["password"] },
    });

    if (!user) {
      return res.status(404).json({ success: false, message: "User inexistent" });
    }

    res.status(200).json({ success: true, data: user });
  } catch (err) {
    console.error("Eroare la preluarea userului:", err);
    res.status(500).json({ success: false, message: "Eroare server" });
  }
});

/* ================================
   3️⃣ Actualizare date personale
================================ */
router.put("/:id", verifyToken, async (req, res) => {
  const id = req.params.id;
  const { name, address, phone } = req.body;

  try {
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User inexistent" });
    }

    if (req.userId !== user.id) {
      return res.status(403).json({ success: false, message: "Acces interzis" });
    }

    // Actualizăm doar câmpurile primite
    user.name = name || user.name;
    user.address = address || user.address;
    user.phone = phone || user.phone;

    await user.save(); // 🔥 salvăm efectiv modificările în DB

    delete user.dataValues.password;

    res.status(200).json({
      success: true,
      message: "Datele au fost actualizate cu succes!",
      data: user,
    });
  } catch (err) {
    console.error("❌ Eroare la actualizarea userului:", err);
    res.status(500).json({
      success: false,
      message: "Eroare la actualizare user",
      error: err.message,
    });
  }
});

/* ================================
   4️⃣ Ștergere cont
================================ */
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User inexistent" });
    }

    await user.destroy();
    res.status(200).json({ success: true, message: "Cont șters cu succes!" });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Eroare la ștergere user",
      error: err.message,
    });
  }
});

/* ================================
   5️⃣ Statistici utilizator (număr comenzi)
================================ */
/* ================================
   5️⃣ Statistici utilizator (produse și comenzi)
================================ */
router.get("/stats", verifyToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.userId);
    if (!user) return res.status(404).json({ success: false, message: "User inexistent" });

    let products = 0;
    let orders = 0;

    // Dacă este vânzător ➜ număr produse create + comenzi primite
    if (user.role === "vanzator" || user.role === "seller") {
      products = await Product.count({ where: { createdBy: req.userId } });

      // număr comenzi DISTINCTE (nu order items)
      const orderItems = await OrderItem.findAll({
        include: [{ model: Product, where: { createdBy: req.userId } }],
        attributes: ["orderId"],
        group: ["orderId"],
      });
      orders = orderItems.length;
    }

    // Dacă este cumpărător ➜ doar număr comenzi plasate
    if (user.role === "cumparator" || user.role === "buyer") {
      orders = await Order.count({ where: { userId: req.userId } });
    }

    res.status(200).json({
      success: true,
      data: { products, orders },
    });
  } catch (err) {
    console.error("Eroare la preluarea statisticilor:", err);
    res.status(500).json({
      success: false,
      message: "Eroare la preluarea statisticilor",
    });
  }
});

// ✅ Numărul de comenzi plasate de cumpărător (versiune separată)
router.get("/orders-count", verifyToken, async (req, res) => {
  try {
    const userId = req.userId;

    // Numărăm comenzile din tabela "Orders" care aparțin utilizatorului logat
    const ordersCount = await Order.count({
      where: { userId },
    });

    return res.status(200).json({
      success: true,
      data: { ordersCount },
    });
  } catch (err) {
    console.error("❌ Eroare la calcularea comenzilor utilizatorului:", err);
    res.status(500).json({
      success: false,
      message: "Eroare la preluarea numărului de comenzi",
    });
  }
});




module.exports = router;
