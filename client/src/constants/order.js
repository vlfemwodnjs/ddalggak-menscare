export const STATUS_LABEL = {
  pending:   '주문 접수',
  preparing: '배송 준비',
  shipping:  '배송 중',
  delivered: '배송 완료',
  cancelled: '취소됨',
}

export const STATUS_COLOR = {
  pending:   { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  preparing: { color: '#4F7FFF', bg: 'rgba(79,127,255,0.1)' },
  shipping:  { color: '#a78bfa', bg: 'rgba(167,139,250,0.1)' },
  delivered: { color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  cancelled: { color: '#9ca3af', bg: 'rgba(156,163,175,0.1)' },
}

export const STATUS_FLOW = ['pending', 'preparing', 'shipping', 'delivered']
