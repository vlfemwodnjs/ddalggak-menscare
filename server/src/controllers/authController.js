const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

const login = async (req, res) => {
  try {
    const { userId, password } = req.body

    if (!userId || !password) {
      return res.status(400).json({ message: '아이디와 비밀번호를 입력해주세요.' })
    }

    const user = await User.findOne({ userId })
    if (!user) {
      return res.status(401).json({ message: '아이디 또는 비밀번호가 올바르지 않습니다.' })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(401).json({ message: '아이디 또는 비밀번호가 올바르지 않습니다.' })
    }

    const token = jwt.sign(
      { userId: user.userId, email: user.email, userType: user.userType },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.json({
      token,
      user: {
        userId: user.userId,
        name: user.name,
        email: user.email,
        address: user.address,
        userType: user.userType,
      },
    })
  } catch (err) {
    res.status(500).json({ message: '서버 오류가 발생했습니다.' })
  }
}

const getMe = async (req, res) => {
  try {
    const user = await User.findOne({ userId: req.user.userId }).select('-password')
    if (!user) return res.status(404).json({ message: '유저를 찾을 수 없습니다.' })
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: '서버 오류가 발생했습니다.' })
  }
}

module.exports = { login, getMe }
