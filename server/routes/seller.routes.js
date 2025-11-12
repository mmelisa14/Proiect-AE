
const express = require('express');
const { Product, Order, OrderItem, User } = require('../database/models');
const { verifyToken } = require('../middleware/authMiddleware');
const router = express.Router();




router.get('/products', verifyToken, async (req, res) => {
  try {
    const sellerId = req.userId;
    const products = await Product.findAll({ where: { createdBy: sellerId } });
    return res.status(200).json({ success: true, data: products });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Error fetching products' });
  }
});


router.post('/products', verifyToken, async (req, res) => {
  try {
    const sellerId = req.userId;
    const { name, description, price, stock, imageUrl } = req.body;
    const product = await Product.create({
      name, description, price, stock, image: imageUrl || null, createdBy: sellerId
    });
    return res.status(201).json({ success: true, data: product });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Error creating product' });
  }
});

//  - update produs (doar proprietar)
router.put('/products/:id', verifyToken, async (req, res) => {
  try {
    const sellerId = req.userId;
    const id = req.params.id;
    const product = await Product.findByPk(id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    if (product.createdBy !== sellerId) return res.status(403).json({ success:false, message:'Forbidden' });

    await product.update(req.body);
    return res.status(200).json({ success: true, data: product });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Error updating product' });
  }
});

// DELETE 
router.delete('/products/:id', verifyToken, async (req, res) => {
  try {
    const sellerId = req.userId;
    const id = req.params.id;
    const product = await Product.findByPk(id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    if (product.createdBy !== sellerId) return res.status(403).json({ success:false, message:'Forbidden' });

    await product.destroy();
    return res.status(200).json({ success:true, message:'Product deleted' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success:false, message:'Error deleting product' });
  }
});

/* ===========================
   COMENZI pentru vânzător
   =========================== */

//  toate comenzile care conțin produse ale acestui vânzător
router.get('/orders', verifyToken, async (req, res) => {
  try {
    const sellerId = req.userId;
   
    const items = await OrderItem.findAll({
      include: [{ model: Product, where: { createdBy: sellerId } }, { model: Order, include: [User] }]
    });

    //  listă de comenzi unice cu detalii utile
    const ordersMap = {};
    for (const it of items) {
      const order = it.Order;
      if (!ordersMap[order.id]) {
        ordersMap[order.id] = {
          id: order.id,
          status: order.status,
          userId: order.userId,
          user: order.User,
          items: []
        };
      }
      ordersMap[order.id].items.push({
        id: it.id,
        productId: it.productId,
        quantity: it.quantity,
        productSnapshot: {
          id: it.Product.id,
          name: it.Product.name,
          image: it.Product.image
        }
      });
    }

    const orders = Object.values(ordersMap);
    return res.status(200).json({ success:true, data: orders });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success:false, message:'Error fetching orders' });
  }
});

// PUT  - update stare comanda 
router.put('/orders/:id/status', verifyToken, async (req, res) => {
  try {
    const sellerId = req.userId;
    const orderId = req.params.id;
    const { status } = req.body;

    
    const items = await OrderItem.findAll({ where: { orderId }, include: [Product] });
    const hasSellerProduct = items.some(it => it.Product.createdBy === sellerId);
    if (!hasSellerProduct) return res.status(403).json({ success:false, message:'Forbidden' });

    const order = await Order.findByPk(orderId);
    if (!order) return res.status(404).json({ success:false, message:'Order not found' });

    await order.update({ status });
    return res.status(200).json({ success:true, data: order });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success:false, message:'Error updating order status' });
  }
});


// ===============================
// STATISTICI vânzător 
// ===============================
router.get("/stats", verifyToken, async (req, res) => {
  try {
    const sellerId = req.userId;

    // Număr produse create de acest vânzător
    const productCount = await Product.count({
      where: { createdBy: sellerId }
    });

    // Număr comenzi primite
  
    const orders = await OrderItem.findAll({
      include: [
        {
          model: Product,
          where: { createdBy: sellerId },
          attributes: [] // nu returnăm detalii produs
        },
        {
          model: Order,
          attributes: ['id', 'userId']
        }
      ]
    });

    
    const uniqueOrderIds = new Set(orders.map(o => o.orderId));
    const orderCount = uniqueOrderIds.size;

    return res.status(200).json({
      success: true,
      data: {
        products: productCount,
        orders: orderCount
      }
    });
  } catch (err) {
    console.error("❌ Eroare la calcularea statisticilor:", err);
    return res.status(500).json({
      success: false,
      message: "Eroare la calcularea statisticilor."
    });
  }
});


// GET  top produse + venit total
router.get('/stats/extended', verifyToken, async (req, res) => {
  try {
    const sellerId = req.userId;

    
    const items = await OrderItem.findAll({
      include: [
        {
          model: Product,
          where: { createdBy: sellerId },
          attributes: ['id', 'name', 'price']
        }
      ]
    });

    
    const salesMap = {};
    let totalEarnings = 0;

    for (const it of items) {
      const { id, name, price } = it.Product;
      const qty = it.quantity;
      const subtotal = price * qty;

      totalEarnings += subtotal;

      if (!salesMap[id]) {
        salesMap[id] = { name, totalQty: 0, totalSales: 0 };
      }

      salesMap[id].totalQty += qty;
      salesMap[id].totalSales += subtotal;
    }

    
    const topProducts = Object.values(salesMap)
      .sort((a, b) => b.totalQty - a.totalQty)
      .slice(0, 3);

    return res.status(200).json({
      success: true,
      data: {
        totalEarnings,
        topProducts
      }
    });
  } catch (err) {
    console.error("Eroare la statistici extinse:", err);
    return res.status(500).json({ success: false, message: "Eroare server la calcul statistici" });
  }
});


module.exports = router;
