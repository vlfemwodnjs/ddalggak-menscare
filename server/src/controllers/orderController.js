const axios = require('axios')
const Order = require('../models/Order')
const Cart = require('../models/Cart')
const Product = require('../models/Product')
const { generateOrderNumber, validateShippingInfo } = require('../utils/order')

const STATUS_LABEL = {
  pending:   '주문 접수',
  preparing: '배송 준비',
  shipping:  '배송 중',
  delivered: '배송 완료',
  cancelled: '취소됨',
}

// 내 주문 목록
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.userId }).sort({ createdAt: -1 })
    res.json(orders)
  } catch (err) {
    console.error('[getMyOrders]', err)
    res.status(500).json({ message: err.message })
  }
}

// 주문 단건 조회
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
    if (!order) return res.status(404).json({ message: '주문을 찾을 수 없습니다.' })
    if (order.userId !== req.user.userId && req.user.userType !== 'admin') {
      return res.status(403).json({ message: '권한이 없습니다.' })
    }
    res.json(order)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// 주문 번호로 단건 조회
const getOrderByNumber = async (req, res) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber })
    if (!order) return res.status(404).json({ message: '주문을 찾을 수 없습니다.' })
    if (order.userId !== req.user.userId && req.user.userType !== 'admin') {
      return res.status(403).json({ message: '권한이 없습니다.' })
    }
    res.json(order)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// 주문 생성 (장바구니 → 주문)
const createOrder = async (req, res) => {
  try {
    const { shippingInfo } = req.body
    const shippingErr = validateShippingInfo(shippingInfo)
    if (shippingErr) return res.status(400).json({ message: shippingErr })

    const cart = await Cart.findOne({ userId: req.user.userId }).populate('items.productId')
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: '장바구니가 비어있습니다.' })
    }

    for (const item of cart.items) {
      if (item.productId.stock < item.quantity) {
        return res.status(400).json({ message: `'${item.productId.name}' 재고가 부족합니다.` })
      }
    }

    const items = cart.items.map(i => ({
      productId: i.productId._id,
      name: i.productId.name,
      price: i.productId.price,
      quantity: i.quantity,
    }))

    const itemsPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
    const discountPrice = 0
    const totalPrice = itemsPrice - discountPrice

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      userId: req.user.userId,
      items,
      shippingInfo,
      payment: { method: req.body.paymentMethod || 'card', status: 'pending' },
      itemsPrice,
      discountPrice,
      totalPrice,
      usedPoints: 0,
      earnedPoints: Math.floor(totalPrice * 0.01),
    })

    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.productId._id, { $inc: { stock: -item.quantity } })
    }

    cart.items = []
    await cart.save()

    res.status(201).json(order)
  } catch (err) {
    console.error('[createOrder]', err)
    res.status(400).json({ message: err.message })
  }
}

// 직접 구매 (단일 상품 바로 주문)
const createDirectOrder = async (req, res) => {
  try {
    const { shippingInfo, productId, quantity = 1, paymentMethod = 'card' } = req.body
    const shippingErr = validateShippingInfo(shippingInfo)
    if (shippingErr) return res.status(400).json({ message: shippingErr })
    if (!productId) return res.status(400).json({ message: '상품 정보가 필요합니다.' })

    const product = await Product.findById(productId)
    if (!product || !product.isActive) return res.status(404).json({ message: '상품을 찾을 수 없습니다.' })
    if (product.stock < quantity) return res.status(400).json({ message: '재고가 부족합니다.' })

    const items = [{ productId: product._id, name: product.name, price: product.price, quantity }]
    const itemsPrice = product.price * quantity
    const discountPrice = 0
    const totalPrice = itemsPrice - discountPrice

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      userId: req.user.userId,
      items,
      shippingInfo,
      payment: { method: paymentMethod, status: 'pending' },
      itemsPrice,
      discountPrice,
      totalPrice,
      usedPoints: 0,
      earnedPoints: Math.floor(totalPrice * 0.01),
    })

    await Product.findByIdAndUpdate(product._id, { $inc: { stock: -quantity } })

    res.status(201).json(order)
  } catch (err) {
    console.error('[createDirectOrder]', err)
    res.status(400).json({ message: err.message })
  }
}

// 결제 완료 처리 (포트원 imp_uid 검증 후 호출)
const confirmPayment = async (req, res) => {
  try {
    const { paymentId } = req.body
    if (!paymentId) return res.status(400).json({ message: 'paymentId가 필요합니다.' })

    const order = await Order.findById(req.params.id)
    if (!order) return res.status(404).json({ message: '주문을 찾을 수 없습니다.' })
    if (order.userId !== req.user.userId) return res.status(403).json({ message: '권한이 없습니다.' })
    if (order.payment.status === 'paid') return res.status(400).json({ message: '이미 결제 완료된 주문입니다.' })

    // 포트원 V2 결제 검증
    const { data: payment } = await axios.get(
      `https://api.portone.io/payments/${encodeURIComponent(paymentId)}`,
      { headers: { Authorization: `PortOne ${process.env.IMP_SECRET}` } }
    )

    if (payment.status !== 'PAID') {
      return res.status(400).json({ message: `결제가 완료되지 않았습니다. (상태: ${payment.status})` })
    }
    if (payment.amount.total !== order.totalPrice) {
      return res.status(400).json({ message: '결제 금액이 주문 금액과 일치하지 않습니다.' })
    }

    order.payment.status = 'paid'
    order.payment.paidAt = new Date()
    order.payment.transactionId = paymentId
    order.payment.method = 'html5_inicis'
    await order.save()

    res.json(order)
  } catch (err) {
    console.error('[confirmPayment]', err)
    const msg = err.response?.data?.message || err.message
    res.status(400).json({ message: msg })
  }
}

// 주문 취소 (본인 + pending 상태만)
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
    if (!order) return res.status(404).json({ message: '주문을 찾을 수 없습니다.' })
    if (order.userId !== req.user.userId) return res.status(403).json({ message: '권한이 없습니다.' })
    if (order.status !== 'pending') return res.status(400).json({ message: '주문 접수 상태에서만 취소할 수 있습니다.' })

    order.status = 'cancelled'
    order.payment.status = order.payment.status === 'paid' ? 'refunded' : order.payment.status
    await order.save()

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } })
    }

    res.json(order)
  } catch (err) {
    console.error('[cancelOrder]', err)
    res.status(500).json({ message: err.message })
  }
}

// 주문 상태 변경 (어드민)
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body
    if (!STATUS_LABEL[status]) return res.status(400).json({ message: '올바르지 않은 상태값입니다.' })

    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true })
    if (!order) return res.status(404).json({ message: '주문을 찾을 수 없습니다.' })
    res.json(order)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

// 전체 주문 조회 (어드민)
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 })
    res.json(orders)
  } catch (err) {
    console.error('[getAllOrders]', err)
    res.status(500).json({ message: err.message })
  }
}

module.exports = {
  getMyOrders,
  getOrderById,
  getOrderByNumber,
  createOrder,
  createDirectOrder,
  confirmPayment,
  cancelOrder,
  updateOrderStatus,
  getAllOrders,
}
