import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import api from '@/api/axios'
import { useAuth } from '@/context/AuthContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cartCount, setCartCount] = useState(0)

  const refreshCart = useCallback(async () => {
    if (!user) { setCartCount(0); return }
    try {
      const { data } = await api.get('/cart')
      const total = (data.items || []).reduce((sum, item) => sum + (item.quantity || 0), 0)
      setCartCount(total)
    } catch {
      setCartCount(0)
    }
  }, [user])

  useEffect(() => {
    refreshCart()
  }, [refreshCart])

  return (
    <CartContext.Provider value={{ cartCount, refreshCart }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
