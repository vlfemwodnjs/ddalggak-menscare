function generateOrderNumber() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  const random = Math.random().toString(36).substring(2, 7).toUpperCase()
  return `ORD-${date}-${random}`
}

function validateShippingInfo(info) {
  if (!info || !info.name || !info.phone || !info.address) {
    return '수령인, 연락처, 주소는 필수입니다.'
  }
  return null
}

module.exports = { generateOrderNumber, validateShippingInfo }
