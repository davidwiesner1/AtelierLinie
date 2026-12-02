import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useShop } from "../context/ShopContext.jsx"
import { formatCzk } from "../lib/checkout.js"
import { NecklaceArt } from "./NecklaceArt.jsx"

export function ProductCard({ product }) {
  const { add } = useShop()
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!added) return undefined
    const timer = setTimeout(() => setAdded(false), 1400)
    return () => clearTimeout(timer)
  }, [added])

  return (
    <article className="card">
      <Link to={`/nahrdelnik/${product.id}`} className="card-art">
        <NecklaceArt product={product} />
      </Link>
      <div className="card-body">
        <p className="eyebrow">{product.metal}</p>
        <h2>
          <Link to={`/nahrdelnik/${product.id}`}>{product.name}</Link>
        </h2>
        <p className="muted">
          {product.stone} · {product.length}
        </p>
        <div className="card-row">
          <strong>{formatCzk(product.price)}</strong>
          <button
            type="button"
            className="btn btn-small"
            onClick={() => {
              add(product.id)
              setAdded(true)
            }}
          >
            {added ? "Přidáno" : "Do košíku"}
          </button>
        </div>
      </div>
    </article>
  )
}
