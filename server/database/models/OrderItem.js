const { DataTypes } = require('sequelize');
const sequelize = require('../connection');


const OrderItem = sequelize.define('OrderItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  orderId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  productId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM("Comandă primită", "În procesare", "Expediată", "Livrată",  "Anulată"),
    allowNull: false,
    defaultValue: "Comandă primită",
  }
}, {
  tableName: 'order_items',
  timestamps: true,
});

module.exports = OrderItem;
