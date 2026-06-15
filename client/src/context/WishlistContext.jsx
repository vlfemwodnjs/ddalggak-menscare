import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import api from '@/api/axios'
import { useAuth } from '@/context/AuthContext'

const WishlistContext = createContext(null)

export function WishlistProvider({ children }) {
  const { user } = useAuth()
  const [wishlistIds, setWishlistIds] = useState([])

  const refreshWishlist = useCallback(async () => {
    if (!user) { setWishlistIds([]); return }
    try {
      const { data } = await api.get('/wishlist')
      setWishlistIds((data.products || []).map(p => p._id || p))
    } catch {
      setWishlistIds([])
    }
  }, [user])

  useEffect(() => { refreshWishlist() }, [refreshWishlist])

  async function toggleWishlist(productId) {
    if (!user) return false
    try {
      const { data } = await api.post(`/wishlist/${productId}`)
      setWishlistIds((data.products || []).map(p => p._id || p))
      return true
    } catch {
      return false
    }
  }

  const isWished = (productId) => wishlistIds.includes(productId)

  return (
    <WishlistContext.Provider value={{ wishlistIds, isWished, toggleWishlist, refreshWishlist }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  return useContext(WishlistContext)
}
