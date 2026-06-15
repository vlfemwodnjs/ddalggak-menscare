const mongoose = require('mongoose')

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },
    userId: { type: String, required: true },

    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 },
      },
    ],

    shippingInfo: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      detailAddress: { type: String, default: '' },
      memo: { type: String, default: '' },
    },

    payment: {
      method: {
        type: String,
        enum: ['card', 'kakaopay', 'tosspay', 'html5_inicis'],
        default: 'card',
      },
      status: {
        type: String,
        enum: ['pending', 'paid', 'refunded'],
        default: 'pending',
      },
      paidAt: { type: Date },
      transactionId: { type: String, default: '' },
    },

    itemsPrice: { type: Number, required: true },
    discountPrice: { type: Number, default: 0 },
    totalPrice: { type: Number, required: true },

    usedPoints: { type: Number, default: 0 },
    earnedPoints: { type: Number, default: 0 },

    status: {
      type: String,
      enum: ['pending', 'preparing', 'shipping', 'delivered', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true }
)

orderSchema.index({ userId: 1, createdAt: -1 })

module.exports = mongoose.model('Order', orderSchema)
