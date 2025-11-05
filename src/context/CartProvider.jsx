import useStorage from '../hook/useStorage'
import { CartContext } from './CartContext'

export default function CartProvider({ children }) {
  const [cart, setCart] = useStorage('cart', [])

  const addToCart = (item) => {
    // Buscar si el producto ya está en el carrito
    const existingItem = cart.find(i => i.id === item.id)
    if (existingItem) {
      // Si existe, actualizar el precio y la cantidad
      const updatedItem = { ...existingItem, quantity: existingItem.quantity + 1 }
      setCart(cart.map(i => i.id === item.id ? updatedItem : i))
    } else {
      // Si no existe, agregar el producto al carrito
      setCart([...cart, { ...item, quantity: 1 }])
    }
  }

  const removeFromCart = (item) => {
    setCart(cart.filter(i => i.id !== item.id))
  }

  const clearCart = () => {
    setCart([])
  }

  const agregarCantidad = (item) => {
    const updatedItem = { ...item, quantity: item.quantity + 1 }
    setCart(cart.map(i => i.id === item.id ? updatedItem : i))
  }

  const removerCantidad = (item) => {
    // validar que el cantidad no sea 0
    if (item.quantity <= 1) return
    const updatedItem = { ...item, quantity: item.quantity - 1 }
    setCart(cart.map(i => i.id === item.id ? updatedItem : i))
  }

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, agregarCantidad, removerCantidad }}>
      {children}
    </CartContext.Provider>
  )
}
