const User = require("./User");
const Product = require("./Product");
const Order = require("./Order");
const OrderItem = require("./OrderItem");

// Relații între modele ORM
// 🔹 Relații User–Product
User.hasMany(Product, { foreignKey: 'createdBy', onDelete: 'SET NULL' });
Product.belongsTo(User, { foreignKey: 'createdBy' });

// 🔹 Relații User–Order
User.hasMany(Order, { foreignKey: 'userId', onDelete: 'SET NULL' });
Order.belongsTo(User, { foreignKey: 'userId' });

// 🔹 Relații Order–OrderItem
Order.hasMany(OrderItem, { foreignKey: 'orderId', onDelete: 'SET NULL' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });

// 🔹 Relații Product–OrderItem
Product.hasMany(OrderItem, { foreignKey: 'productId', onDelete: 'SET NULL' });
OrderItem.belongsTo(Product, { foreignKey: 'productId' });


module.exports = { User, Product, Order, OrderItem };
