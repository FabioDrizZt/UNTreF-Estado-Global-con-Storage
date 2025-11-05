import { useState, useEffect } from 'react'
import Card from './Card'

export default function ProductList() {
  const [products, setProducts] = useState([])

  useEffect(() => {
    fetch('https://fakestoreapi.com/products')
      .then(res => res.json())
      .then(data => setProducts(data))
  }, [])

  return (
    <div className="products-grid">
      {products.map(product => (
        <Card key={product.id} {...product} />
      ))}
    </div>
  )
}
