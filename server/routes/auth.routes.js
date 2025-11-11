// server/routes/auth.routes.js
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../database/models');
const { isValidToken } = require('../utils/token');
const { verifyToken } = require("../middleware/authMiddleware");


const router = express.Router();

/* ================================================
   🔹 LOGIN UTILIZATOR
   ================================================ */
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // caută utilizatorul după email
    const existingUser = await User.findOne({ where: { email } });

    if (!existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Utilizatorul nu există.',
      });
    }

    // compară parola introdusă cu cea hash-uită din DB
    const isPasswordValid = await bcrypt.compare(password, existingUser.password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Parolă incorectă.',
      });
    }

    // generează token JWT
    const token = jwt.sign(
      {
        id: existingUser.id,
        email: existingUser.email,
        role: existingUser.role,
      },
      process.env.TOKEN_SECRET,
      { expiresIn: '1h' }
    );

    // nu trimitem parola înapoi la client
    const userData = {
      id: existingUser.id,
      name: existingUser.name,
      email: existingUser.email,
      role: existingUser.role,
    };

    return res.status(200).json({
      success: true,
      message: 'Autentificare reușită.',
      token,
      user: userData,
    });
  } catch (err) {
    console.error('❌ Eroare la autentificare:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Eroare de server.',
      error: err.message,
    });
  }
});

/* ================================================
   🔹 VERIFICARE TOKEN
   ================================================ */
router.post('/check', (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({
      success: false,
      message: 'Token lipsă.',
    });
  }

  const validToken = isValidToken(token);

  if (!validToken) {
    return res.status(400).json({
      success: false,
      message: 'Token invalid sau expirat.',
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Token valid.',
  });
});


// 🔹 Obține datele utilizatorului
router.get("/me", verifyToken, async (req, res) => {
  const user = await User.findByPk(req.userId);
  res.status(200).json({ success: true, data: user });
});

// 🔹 Actualizează datele utilizatorului
router.put("/update", verifyToken, async (req, res) => {
  const user = await User.findByPk(req.userId);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });

  const { name, email, password } = req.body;
  if (name) user.name = name;
  if (email) user.email = email;
  if (password) {
    const bcrypt = require("bcrypt");
    user.password = bcrypt.hashSync(password, 10);
  }

  await user.save();
  res.status(200).json({ success: true, message: "User updated", data: user });
});

// 🔹 Șterge contul utilizatorului
router.delete("/delete", verifyToken, async (req, res) => {
  const user = await User.findByPk(req.userId);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });

  await user.destroy();
  res.status(200).json({ success: true, message: "Account deleted" });
});

// 🔹 Statistici (nr produse & comenzi)
router.get("/stats/user", verifyToken, async (req, res) => {
  const { Product, Order } = require("../database/models");

  const productCount = await Product.count({ where: { createdBy: req.userId } });
  const orderCount = await Order.count({ where: { userId: req.userId } });

  res.status(200).json({
    success: true,
    data: { products: productCount, orders: orderCount },
  });
});


module.exports = router;
