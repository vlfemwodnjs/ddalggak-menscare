const Wishlist = require('../models/Wishlist')
const Product = require('../models/Product')

const getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ userId: req.user.userId }).populate('products')
    res.json(wishlist || { userId: req.user.userId, products: [] })
  } catch (err) {
    console.error('[getWishlist]', err)
    res.status(500).json({ message: err.message })
  }
}

const toggleWishlist = async (req, res) => {
  try {
    const { productId } = req.params

    const product = await Product.findById(productId)
    if (!product || !product.isActive) {
      return res.status(404).json({ message: '상품을 찾을 수 없습니다.' })
    }

    let wishlist = await Wishlist.findOne({ userId: req.user.userId })
    if (!wishlist) wishlist = new Wishlist({ userId: req.user.userId, products: [] })

    const idx = wishlist.products.findIndex(id => id.toString() === productId)
    if (idx === -1) {
      wishlist.products.push(productId)
    } else {
      wishlist.products.splice(idx, 1)
    }

    await wishlist.save()
    await wishlist.populate('products')
    res.json(wishlist)
  } catch (err) {
    console.error('[toggleWishlist]', err)
    res.status(400).json({ message: err.message })
  }
}

module.exports = { getWishlist, toggleWishlist }
