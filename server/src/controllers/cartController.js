const Cart = require('../models/Cart')
const Product = require('../models/Product')

const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.userId }).populate('items.productId')
    res.json(cart || { userId: req.user.userId, items: [] })
  } catch (err) {
    console.error('[getCart]', err)
    res.status(500).json({ message: err.message })
  }
}

const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body
    if (!productId) return res.status(400).json({ message: '상품 ID가 필요합니다.' })
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: '수량은 1 이상의 정수여야 합니다.' })
    }

    const product = await Product.findById(productId)
    if (!product || !product.isActive) return res.status(404).json({ message: '상품을 찾을 수 없습니다.' })
    if (product.stock === 0) return res.status(400).json({ message: '품절된 상품입니다.' })

    let cart = await Cart.findOne({ userId: req.user.userId })
    if (!cart) cart = new Cart({ userId: req.user.userId, items: [] })

    const existing = cart.items.find(i => i.productId.toString() === productId)
    if (existing) {
      existing.quantity = Math.min(product.stock, existing.quantity + quantity)
    } else {
      cart.items.push({ productId, quantity: Math.min(product.stock, quantity) })
    }

    await cart.save()
    await cart.populate('items.productId')
    res.json(cart)
  } catch (err) {
    console.error('[addToCart]', err)
    res.status(400).json({ message: err.message })
  }
}

const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body
    if (!quantity || quantity < 1) return res.status(400).json({ message: '수량은 1 이상이어야 합니다.' })

    const cart = await Cart.findOne({ userId: req.user.userId })
    if (!cart) return res.status(404).json({ message: '장바구니가 없습니다.' })

    const item = cart.items.find(i => i.productId.toString() === req.params.productId)
    if (!item) return res.status(404).json({ message: '장바구니에 없는 상품입니다.' })

    const product = await Product.findById(req.params.productId)
    if (product && quantity > product.stock) {
      return res.status(400).json({ message: `재고가 부족합니다. (최대 ${product.stock}개)` })
    }

    item.quantity = quantity
    await cart.save()
    await cart.populate('items.productId')
    res.json(cart)
  } catch (err) {
    console.error('[updateCartItem]', err)
    res.status(400).json({ message: err.message })
  }
}

const removeFromCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.userId })
    if (!cart) return res.status(404).json({ message: '장바구니가 없습니다.' })

    cart.items = cart.items.filter(i => i.productId.toString() !== req.params.productId)
    await cart.save()
    await cart.populate('items.productId')
    res.json(cart)
  } catch (err) {
    console.error('[removeFromCart]', err)
    res.status(500).json({ message: err.message })
  }
}

const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.userId })
    if (cart) { cart.items = []; await cart.save() }
    res.json({ message: '장바구니가 비워졌습니다.' })
  } catch (err) {
    console.error('[clearCart]', err)
    res.status(500).json({ message: err.message })
  }
}

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart }
