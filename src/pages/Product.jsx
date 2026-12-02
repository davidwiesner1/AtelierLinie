import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { NecklaceArt } from "../components/NecklaceArt.jsx"
import { ProductCard } from "../components/ProductCard.jsx"
import { getProduct } from "../data/products.js"
import { useShop } from "../context/ShopContext.jsx"
import { formatCzk } from "../lib/checkout.js"

export function Product() {
  const { id } = useParams()
  const product = getProduct(id)
  const { add, products } = useShop()
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!added) return undefined
    const timer = setTimeout(() => setAdded(false), 1600)
    return () => clearTimeout(timer)
  }, [added])

  if (!product) {
    return (
      <section className="wrap page">
        <h1 className="page-title">Náhrdelník jsme nenašli.</h1>
        <Link to="/nahrdelniky" className="btn">
          Zpět do katalogu
        </Link>
      </section>
    )
  }

  const related = products.filter((item) => item.id !== product.id && item.group === product.group).slice(0, 3)

  return (
    <article className="wrap page">
      <p className="eyebrow">
        <Link to="/nahrdelniky">Náhrdelníky</Link> / {product.sku}
      </p>
      <div className="product-layout">
        <NecklaceArt product={product} />
        <div>
          <h1 className="page-title">{product.name}</h1>
          <p className="price">{formatCzk(product.price)}</p>
          <p className="lead">{product.summary}</p>
          <p>{product.description}</p>
          <dl className="specs">
            <div>
              <dt>Kámen</dt>
              <dd>{product.stone}</dd>
            </div>
            <div>
              <dt>Kov</dt>
              <dd>{product.metal}</dd>
            </div>
            <div>
              <dt>Délka</dt>
              <dd>{product.length}</dd>
            </div>
            <div>
              <dt>Dostupnost</dt>
              <dd>Skladem</dd>
            </div>
          </dl>
          <button
            type="button"
            className="btn"
            onClick={() => {
              add(product.id)
              setAdded(true)
            }}
          >
            {added ? "Přidáno do košíku" : "Do košíku"}
          </button>
          {added && (
            <p className="added-note">
              <Link to="/kosik">Přejít do košíku</Link>
            </p>
          )}
        </div>
      </div>
      {related.length > 0 && (
        <section className="related">
          <h2>Podobné v katalogu</h2>
          <div className="grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
