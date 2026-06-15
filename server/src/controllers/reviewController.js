const Review = require('../models/Review')
const User = require('../models/User')

const getReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ productId: req.params.productId })
      .sort({ createdAt: -1 })
    res.json(reviews)
  } catch (err) {
    console.error('[getReviews]', err)
    res.status(500).json({ message: err.message })
  }
}

const createReview = async (req, res) => {
  try {
    const { rating, content } = req.body
    const { productId } = req.params
    const { userId } = req.user

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: '별점은 1~5 사이여야 합니다.' })
    }
    if (!content?.trim()) {
      return res.status(400).json({ message: '리뷰 내용을 입력해주세요.' })
    }

    const user = await User.findOne({ userId }).select('name')
    if (!user) return res.status(404).json({ message: '사용자를 찾을 수 없습니다.' })

    const existing = await Review.findOne({ productId, userId })
    if (existing) return res.status(409).json({ message: '이미 리뷰를 작성하셨습니다.' })

    const review = await Review.create({
      productId, userId, userName: user.name, rating: Number(rating), content: content.trim(),
    })
    res.status(201).json(review)
  } catch (err) {
    console.error('[createReview]', err)
    res.status(400).json({ message: err.message })
  }
}

const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id)
    if (!review) return res.status(404).json({ message: '리뷰를 찾을 수 없습니다.' })

    const isOwner = review.userId === req.user.userId
    const isAdmin = req.user.userType === 'admin'
    if (!isOwner && !isAdmin) return res.status(403).json({ message: '권한이 없습니다.' })

    await review.deleteOne()
    res.json({ message: '리뷰가 삭제됐습니다.' })
  } catch (err) {
    console.error('[deleteReview]', err)
    res.status(500).json({ message: err.message })
  }
}

module.exports = { getReviews, createReview, deleteReview }
