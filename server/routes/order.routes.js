const express = require('express');
const { verifyToken } = require('../middleware/authMiddleware');
const { Order, OrderItem, Product, User } = require('../database/models');
const router = express.Router();

/* ================================
   🟢 1️⃣ Creare comandă (checkout)
================================ */
router.post('/', verifyToken, async (req, res) => {
  const userId = req.userId;
  const { items } = req.body; // [{ productId, quantity }, ...]

  try {
    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No items in order' });
    }

    let totalPrice = 0;
    const orderItemsData = [];

    // Verifică disponibilitatea fiecărui produs
    for (const item of items) {
      const product = await Product.findByPk(item.productId);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product ${item.productId} not found` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name} (available: ${product.stock})`,
        });
      }

      // calculează subtotal și actualizează stocul
      const subtotal = product.price * item.quantity;
      totalPrice += subtotal;
      orderItemsData.push({
        productId: product.id,
        quantity: item.quantity,
        price: product.price,
      });

      // scade stocul produsului
      product.stock -= item.quantity;
      await product.save();
    }



    // Creează comanda principală
    const order = await Order.create({
      userId,
      totalPrice,
      status: 'Comandă primită',
    });

    // Adaugă produsele în OrderItem
    for (const data of orderItemsData) {
      await OrderItem.create({ ...data, orderId: order.id });
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: { orderId: order.id, totalPrice },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error creating order', error: err.message });
  }
});

/* ================================
   🔵 2️⃣ Comenzile utilizatorului (client)
================================ */
router.get('/', verifyToken, async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.userId },
      include: [{ model: OrderItem, include: [Product] }],
    });
    res.status(200).json({ success: true, data: orders });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching orders', error: err.message });
  }
});

/* ================================
   🟣 3️⃣ Comenzile pentru vânzător (produsele sale)
================================ */
router.get('/seller', verifyToken, async (req, res) => {
  try {
    // Găsește comenzile care conțin produse create de acest vânzător
    const orders = await Order.findAll({
      include: [
        {
          model: OrderItem,
          include: [
            {
              model: Product,
              where: { createdBy: req.userId },
            },
          ],
        },
        { model: User, attributes: ['name', 'email'] },
      ],
      order: [['createdAt', 'DESC']],
    });

    // Formatează datele pentru front-end
    const formatted = orders.map((order) => ({
      id: order.id,
      customerName: order.User?.name || 'Client necunoscut',
      customerEmail: order.User?.email,
      status: order.status,
      createdAt: order.createdAt,
      productName: order.OrderItems[0]?.Product?.name,
      productImage: order.OrderItems[0]?.Product?.image,
    }));

    res.status(200).json({ success: true, data: formatted });
  } catch (err) {
    console.error('Eroare la preluarea comenzilor vânzătorului:', err);
    res.status(500).json({ success: false, message: 'Eroare la preluarea comenzilor.' });
  }
});

/* ================================
   🟠 4️⃣ Actualizare status comandă
================================ */
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const { status } = req.body;
    const allowed = ['Comandă primită', 'În procesare', 'Expediată', 'Livrată'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    await order.update({ status });
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating order', error: err.message });
  }
});

/* ================================
   🔴 5️⃣ Ștergere comandă
================================ */
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    await order.destroy();
    res.status(200).json({ success: true, message: 'Order deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting order', error: err.message });
  }
});

module.exports = router;
