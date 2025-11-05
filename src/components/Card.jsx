import { useCart } from "../hook/useCart"

export default function Card({id, title, price, image }) {
  const { addToCart } = useCart()
  return (
    <article className="product-card">
      <img className="product-image" src={image} alt={title} />
      <div className="product-info">
        <h2 className="product-name">{title}</h2>
        <p className="product-price">${price}</p>
        <div className="product-actions">
          <button onClick={() => addToCart({ id, title, price, image })} className="add-to-cart-btn">
            Añadir al carrito
          </button>
        </div>
      </div>
    </article>
  )
}
