const express = require('express')
const router = express.Router()
const {
  getMyOrders,
  getOrderById,
  getOrderByNumber,
  createOrder,
  createDirectOrder,
  confirmPayment,
  cancelOrder,
  updateOrderStatus,
  getAllOrders,
} = require('../controllers/orderController')
const auth = require('../middleware/auth')
const adminOnly = require('../middleware/adminOnly')

router.get('/my', auth, getMyOrders)                              // 내 주문 목록
router.get('/all', auth, adminOnly, getAllOrders)                  // 전체 주문 (어드민)
router.get('/number/:orderNumber', auth, getOrderByNumber)        // 주문번호로 조회
router.get('/:id', auth, getOrderById)                            // ID로 단건 조회
router.post('/', auth, createOrder)                               // 장바구니 → 주문
router.post('/direct', auth, createDirectOrder)                   // 단일 상품 바로 구매
router.patch('/:id/confirm-payment', auth, confirmPayment)        // 결제 완료 처리
router.patch('/:id/cancel', auth, cancelOrder)                    // 주문 취소
router.patch('/:id/status', auth, adminOnly, updateOrderStatus)   // 상태 변경 (어드민)

module.exports = router
