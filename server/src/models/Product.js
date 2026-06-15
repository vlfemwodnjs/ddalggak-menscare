const mongoose = require('mongoose')

const CATEGORIES = ['토너', '앰플', '크림', '선크림']

const productSchema = new mongoose.Schema(
  {
    sku:            { type: String, required: true, unique: true },
    name:           { type: String, required: true },
    category:       { type: String, enum: CATEGORIES, required: true },
    recommendedFor: { type: String, default: '' },
    description:    { type: String, default: '' },
    price:          { type: Number, required: true, min: 0 },
    images:         [{ type: String }],
    stock:          { type: Number, required: true, default: 0, min: 0 },
    isActive:       { type: Boolean, default: true },
  },
  { timestamps: true }
)

productSchema.index({ category: 1, isActive: 1 })
productSchema.index({ name: 'text' })

module.exports = mongoose.model('Product', productSchema)
