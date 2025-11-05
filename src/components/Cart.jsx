import { useCart } from "../hook/useCart"

export default function Cart() {
  const { cart, removeFromCart, clearCart, agregarCantidad, removerCantidad } = useCart()

  return (
    <section className="cart-section">
      <div className="cart-header">
        <h2 className="cart-title">
          Carrito de Compras
        </h2>
        {cart.length > 0 && (
          <button className="clear-cart-btn" onClick={clearCart}>
            Vaciar carrito 🗑️
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <p>Tu carrito está vacío</p>
          <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
            ¡Agrega productos para comenzar tu compra!
          </p>
        </div>
      ) : (
        <ul className="cart-list">
          {cart.map(item => (
            <li key={item.id} className="cart-item">
              <img
                className="cart-item-image"
                src={item.image}
                alt={item.name}
              />
              <div className="cart-item-info">
                <h3 className="cart-item-name">{item.name}</h3>
                <p className="cart-item-price">
                  ${Number(item.price).toLocaleString('es-AR')}
                </p>
                <p className="cart-item-quantity">
                  Cantidad: {item.quantity}
                </p>
                <button
                  className="remove-btn"
                  onClick={() => agregarCantidad(item)}
                >
                  +
                </button>
                <button
                  className="remove-btn"
                  onClick={() => removerCantidad(item)}
                >
                  -
                </button>
              </div>
              <button
                className="remove-btn"
                onClick={() => removeFromCart(item)}
              >
                Quitar
              </button>

            </li>
          ))}
        </ul>
      )}
    </section >
  )
}
