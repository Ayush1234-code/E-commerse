const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true 
  },
  items: [{
    product: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Product',
      required: true 
    },
    quantity: { 
      type: Number, 
      required: true,
      min: 1 
    }
  }],
  totalAmount: { 
    type: Number, 
    required: true,
    min: 0 
  },
  status: { 
    type: String, 
    default: 'Pending',
    enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Prevent OverwriteModelError
const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);

module.exports = Order;