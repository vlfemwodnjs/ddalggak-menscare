const express = require('express')
const router = express.Router()
const { getCart, addToCart, updateCartItem, removeFromCart, clearCart } = require('../controllers/cartController')
const auth = require('../middleware/auth')

router.get('/', auth, getCart)
router.post('/', auth, addToCart)
router.put('/:productId', auth, updateCartItem)
router.delete('/clear', auth, clearCart)
router.delete('/:productId', auth, removeFromCart)

module.exports = router
