const bcrypt = require('bcryptjs')
const User = require('../models/User')

const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password')
    res.json(users)
  } catch (err) {
    console.error('[getUsers]', err)
    res.status(500).json({ message: err.message })
  }
}

const getUserById = async (req, res) => {
  try {
    const user = await User.findOne({ userId: req.params.userId }).select('-password')
    if (!user) return res.status(404).json({ message: '유저를 찾을 수 없습니다' })
    res.json(user)
  } catch (err) {
    console.error('[getUserById]', err)
    res.status(500).json({ message: err.message })
  }
}

const createUser = async (req, res) => {
  try {
    const { userId, email, name, address, password } = req.body

    if (!userId || !email || !name || !address || !password) {
      return res.status(400).json({ message: '모든 필드를 입력해주세요.' })
    }
    if (password.length < 6) {
      return res.status(400).json({ message: '비밀번호는 6자 이상이어야 합니다.' })
    }

    const existingId = await User.findOne({ userId })
    if (existingId) return res.status(409).json({ message: '이미 사용 중인 아이디입니다.' })

    const existingEmail = await User.findOne({ email })
    if (existingEmail) return res.status(409).json({ message: '이미 사용 중인 이메일입니다.' })

    const hashedPassword = await bcrypt.hash(password, 10)

    // userType은 항상 'customer'로 고정 — 클라이언트에서 admin 설정 불가
    const user = new User({ userId, email, name, address, password: hashedPassword, userType: 'customer' })
    const saved = await user.save()
    const { password: _, ...result } = saved.toObject()
    res.status(201).json(result)
  } catch (err) {
    console.error('[createUser]', err)
    res.status(400).json({ message: err.message })
  }
}

// 어드민 전용: 유저 정보 수정 (userRoutes에서 adminOnly 미들웨어로 보호)
const updateUser = async (req, res) => {
  try {
    const { name, email, address, userType } = req.body
    const allowedUpdate = {}
    if (name !== undefined) allowedUpdate.name = name
    if (email !== undefined) allowedUpdate.email = email
    if (address !== undefined) allowedUpdate.address = address
    if (userType !== undefined && ['customer', 'admin'].includes(userType)) {
      allowedUpdate.userType = userType
    }

    const user = await User.findOneAndUpdate(
      { userId: req.params.userId },
      allowedUpdate,
      { new: true, runValidators: true }
    ).select('-password')
    if (!user) return res.status(404).json({ message: '유저를 찾을 수 없습니다' })
    res.json(user)
  } catch (err) {
    console.error('[updateUser]', err)
    res.status(400).json({ message: err.message })
  }
}

const deleteUser = async (req, res) => {
  try {
    const user = await User.findOneAndDelete({ userId: req.params.userId })
    if (!user) return res.status(404).json({ message: '유저를 찾을 수 없습니다' })
    res.json({ message: '유저가 삭제되었습니다' })
  } catch (err) {
    console.error('[deleteUser]', err)
    res.status(500).json({ message: err.message })
  }
}

const updateMe = async (req, res) => {
  try {
    const { name, email, address, password, newPassword } = req.body
    const user = await User.findOne({ userId: req.user.userId })
    if (!user) return res.status(404).json({ message: '유저를 찾을 수 없습니다' })

    if (name) user.name = name
    if (email) user.email = email
    if (address !== undefined) user.address = address

    if (newPassword) {
      if (!password) return res.status(400).json({ message: '현재 비밀번호를 입력해주세요.' })
      if (newPassword.length < 6) return res.status(400).json({ message: '새 비밀번호는 6자 이상이어야 합니다.' })
      const isMatch = await bcrypt.compare(password, user.password)
      if (!isMatch) return res.status(400).json({ message: '현재 비밀번호가 올바르지 않습니다.' })
      user.password = await bcrypt.hash(newPassword, 10)
    }

    await user.save()
    const { password: _, ...result } = user.toObject()
    res.json(result)
  } catch (err) {
    console.error('[updateMe]', err)
    res.status(400).json({ message: err.message })
  }
}

module.exports = { getUsers, getUserById, createUser, updateUser, updateMe, deleteUser }
