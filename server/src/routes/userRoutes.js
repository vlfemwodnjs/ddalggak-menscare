const express = require('express')
const router = express.Router()
const { getUsers, getUserById, createUser, updateUser, updateMe, deleteUser } = require('../controllers/userController')
const auth = require('../middleware/auth')
const adminOnly = require('../middleware/adminOnly')

router.post('/', createUser)                           // 회원가입 (공개)
router.get('/', auth, adminOnly, getUsers)             // 전체 유저 조회 (어드민)
router.put('/me', auth, updateMe)                      // 내 정보 수정 (로그인 필요)
router.get('/:userId', auth, adminOnly, getUserById)   // 단건 조회 (어드민 전용)
router.put('/:userId', auth, adminOnly, updateUser)    // 수정 (어드민 전용)
router.delete('/:userId', auth, adminOnly, deleteUser) // 삭제 (어드민)

module.exports = router
