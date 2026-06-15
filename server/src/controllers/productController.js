const Product = require('../models/Product')
const { uploadToCloudinary } = require('../middleware/upload')

const getProducts = async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, inStock, page, limit } = req.query
    const filter = { isActive: true }
    if (category) filter.category = category
    if (search) filter.name = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' }
    const minNum = Number(minPrice)
    const maxNum = Number(maxPrice)
    if (!isNaN(minNum) && minPrice) filter.price = { ...filter.price, $gte: minNum }
    if (!isNaN(maxNum) && maxPrice) filter.price = { ...filter.price, $lte: maxNum }
    if (inStock === 'true') filter.stock = { $gt: 0 }

    if (page || limit) {
      const pageNum = Math.max(1, parseInt(page) || 1)
      const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10))
      const total = await Product.countDocuments(filter)
      const products = await Product.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
      return res.json({
        products,
        totalCount: total,
        totalPages: Math.ceil(total / limitNum),
        currentPage: pageNum,
      })
    }

    const products = await Product.find(filter).sort({ createdAt: -1 })
    res.json(products)
  } catch (err) {
    console.error('[getProducts]', err)
    res.status(500).json({ message: err.message })
  }
}

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product || !product.isActive) return res.status(404).json({ message: '상품을 찾을 수 없습니다.' })
    res.json(product)
  } catch (err) {
    console.error('[getProductById]', err)
    res.status(500).json({ message: err.message })
  }
}

const createProduct = async (req, res) => {
  try {
    const { sku, name, category, recommendedFor, description, price, stock } = req.body

    if (!sku || !name || !category || price == null) {
      return res.status(400).json({ message: 'SKU, 상품명, 카테고리, 가격은 필수입니다.' })
    }

    const existingSku = await Product.findOne({ sku })
    if (existingSku) return res.status(409).json({ message: '이미 사용 중인 SKU입니다.' })

    // 이미지 업로드 (최대 5장)
    let images = []
    if (req.files?.length > 0) {
      const uploads = await Promise.all(
        req.files.map(file => uploadToCloudinary(file.buffer))
      )
      images = uploads.map(r => r.secure_url)
    }

    const product = new Product({ sku, name, category, recommendedFor, description, price, stock: stock || 0, images })
    const saved = await product.save()
    res.status(201).json(saved)
  } catch (err) {
    console.error('[createProduct]', err)
    res.status(400).json({ message: err.message })
  }
}

const updateProduct = async (req, res) => {
  try {
    const { existingImages, ...rest } = req.body
    const updates = { ...rest }

    // 기존 이미지 유지 + 새 이미지 추가
    const kept = existingImages
      ? Array.isArray(existingImages) ? existingImages : [existingImages]
      : []

    let newUploads = []
    if (req.files?.length > 0) {
      const results = await Promise.all(req.files.map(f => uploadToCloudinary(f.buffer)))
      newUploads = results.map(r => r.secure_url)
    }

    updates.images = [...kept, ...newUploads]

    const product = await Product.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
    if (!product) return res.status(404).json({ message: '상품을 찾을 수 없습니다.' })
    res.json(product)
  } catch (err) {
    console.error('[updateProduct]', err)
    res.status(400).json({ message: err.message })
  }
}

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true })
    if (!product) return res.status(404).json({ message: '상품을 찾을 수 없습니다.' })
    res.json({ message: '상품이 삭제되었습니다.' })
  } catch (err) {
    console.error('[deleteProduct]', err)
    res.status(500).json({ message: err.message })
  }
}

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct }
