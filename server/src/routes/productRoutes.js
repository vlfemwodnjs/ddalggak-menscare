const express = require('express')
const router = express.Router()
const { getProducts, getProductById, createProduct, updateProduct, deleteProduct } = require('../controllers/productController')
const auth = require('../middleware/auth')
const adminOnly = require('../middleware/adminOnly')
const { upload } = require('../middleware/upload')

router.get('/',    getProducts)
router.get('/:id', getProductById)
router.post('/',    auth, adminOnly, upload.array('images', 5), createProduct)
router.put('/:id',  auth, adminOnly, upload.array('images', 5), updateProduct)
router.delete('/:id', auth, adminOnly, deleteProduct)

module.exports = router
