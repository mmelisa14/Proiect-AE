const express = require("express");
const multer = require("multer");
const path = require("path");
const { Product } = require("../database/models");
const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();

/* ================================
   ⚙️ Multer config pentru upload imagini
================================ */
const fs = require("fs");

// 🧩 Configurare multer corectă pentru salvare imagini
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "../uploads/products");

    // ✅ verificăm dacă folderul există; dacă nu, îl creăm automat
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});


const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = [".png", ".jpg", ".jpeg", ".gif", ".webp"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) {
      return cb(new Error("Invalid file type"));
    }
    cb(null, true);
  },
});

/* ================================
   🟢 1️⃣ Create Product (Vânzător autenticat)
================================ */
router.post("/", verifyToken, upload.single("image"), async (req, res) => {
  try {
    const { name, description, price, stock, userId } = req.body;
    const image = req.file ? req.file.filename : null;

    const product = await Product.create({
      name,
      description,
      price,
      stock,
      image,
      createdBy: userId || req.userId,
    });

    res.status(201).json({
      success: true,
      message: "Produs adăugat cu succes!",
      data: product,
    });
  } catch (err) {
    console.error("Eroare creare produs:", err);
    res.status(500).json({
      success: false,
      message: "Eroare la creare produs",
      error: err.message,
    });
  }
});

/* ================================
   🔵 2️⃣ Get All Products (toți)
================================ */
router.get("/", async (req, res) => {
  try {
    const products = await Product.findAll();
    const formatted = products.map((p) => ({
      ...p.dataValues,
      imageUrl: p.image
        ? `http://localhost:3000/uploads/products/${p.image}`
        : null,
    }));
    res.status(200).json({ success: true, data: formatted });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Eroare la obținerea produselor" });
  }
});

/* ================================
   🔹 3️⃣ Get Products by User (vânzător)
================================ */
router.get("/user/:userId", verifyToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const products = await Product.findAll({
      where: { createdBy: userId },
    });
    const formatted = products.map((p) => ({
      ...p.dataValues,
      imageUrl: p.image
        ? `http://localhost:3000/uploads/products/${p.image}`
        : null,
    }));
    res.status(200).json({ success: true, data: formatted });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ success: false, message: "Eroare la obținerea produselor." });
  }
});

/* ================================
   🟠 4️⃣ Update Product (doar creatorul)
================================ */
router.put("/:id", verifyToken, upload.single("image"), async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);
    if (!product)
      return res
        .status(404)
        .json({ success: false, message: "Produsul nu a fost găsit" });

    if (product.createdBy !== req.userId) {
      return res
        .status(403)
        .json({ success: false, message: "Nu ai dreptul să modifici acest produs" });
    }

    const updates = {};
    if (req.body.name) updates.name = req.body.name;
    if (req.body.description) updates.description = req.body.description;
    if (req.body.price) updates.price = req.body.price;
    if (req.body.stock) updates.stock = req.body.stock;
    if (req.file) updates.image = req.file.filename;

    await product.update(updates);
    res.status(200).json({ success: true, message: "Produs actualizat", data: product });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Eroare la actualizarea produsului" });
  }
});

/* ================================
   🔴 5️⃣ Delete Product (doar creatorul)
================================ */
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);

    if (!product)
      return res
        .status(404)
        .json({ success: false, message: "Produsul nu există" });

    if (product.createdBy !== req.userId) {
      return res
        .status(403)
        .json({ success: false, message: "Nu poți șterge acest produs" });
    }

    await product.destroy();
    res.status(200).json({ success: true, message: "Produs șters cu succes" });
  } catch (err) {
    console.error("Eroare la ștergere:", err);
    res.status(500).json({
      success: false,
      message: "Eroare la ștergere produs",
      error: err.message,
    });
  }
});

/* ================================
   🧮 6️⃣ Actualizare stoc
================================ */
router.put("/:id/stock", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { stock } = req.body;

    const product = await Product.findByPk(id);
    if (!product)
      return res
        .status(404)
        .json({ success: false, message: "Produsul nu există" });

    if (product.createdBy !== req.userId) {
      return res
        .status(403)
        .json({ success: false, message: "Nu poți modifica acest produs" });
    }

    await product.update({ stock });
    res.status(200).json({ success: true, message: "Stoc actualizat", data: product });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Eroare la actualizarea stocului",
      error: err.message,
    });
  }
});

module.exports = router;
