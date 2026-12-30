const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        // Snapshot of name & price at purchase time (products can change later)
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 },
      },
    ],
    totalAmount: { type: Number, required: true, min: 0 },

    // Who to deliver to. Not required here, because old orders don't have them:
    // the checkout controller requires them for every new order.
    customerName: { type: String, trim: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },

    // totalAmount already includes deliveryCharge. Old orders have no area.
    deliveryArea: { type: String, enum: ['inside_dhaka', 'outside_dhaka'] },
    deliveryCharge: { type: Number, default: 0, min: 0 },

    paymentMethod: { type: String, enum: ['COD', 'STRIPE', 'BKASH', 'NAGAD'], required: true },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending',
    },
    orderStatus: {
      type: String,
      enum: ['processing', 'shipped', 'delivered', 'cancelled'],
      default: 'processing',
    },

    // Set for STRIPE orders so we can ask Stripe "was this session paid?"
    stripeSessionId: { type: String },

    // Set for BKASH / NAGAD orders, so the admin can check the money arrived
    senderNumber: { type: String, trim: true },
    transactionId: { type: String, trim: true, uppercase: true },

    // true once we have taken the items out of Product.stock.
    // WHY: if the order is cancelled, we only put stock back when it was taken.
    stockDeducted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// One TrxID can only be used for one order
orderSchema.index(
  { transactionId: 1 },
  { unique: true, partialFilterExpression: { transactionId: { $type: 'string' } } }
);

module.exports = mongoose.model('Order', orderSchema);