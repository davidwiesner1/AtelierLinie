import { useMemo, useState } from "react"
import { ProductCard } from "../components/ProductCard.jsx"
import { useShop } from "../context/ShopContext.jsx"

const FILTERS = [
  { id: "vse", label: "Vše" },
  { id: "kristal", label: "Křišťál" },
  { id: "kamen", label: "Drahokamy" },
  { id: "perla", label: "Perly" },
  { id: "silver", label: "Stříbro" },
  { id: "gold", label: "Pozlacené" },
]

export function Catalog() {
  const { products } = useShop()
  const [filter, setFilter] = useState("vse")

  const visible = useMemo(() => {
    if (filter === "vse") return products
    if (filter === "silver" || filter === "gold") return products.filter((product) => product.metalId === filter)
    return products.filter((product) => product.group === filter)
  }, [filter, products])

  return (
    <section className="wrap page">
      <p className="eyebrow">Katalog · {products.length} kusů</p>
      <h1 className="page-title">Náhrdelníky</h1>
      <p className="lead narrow">
        Všechno jsou korálkové náhrdelníky. Filtr zuží výběr podle kamene nebo kovu. Cena je za kus.
      </p>
      <div className="filters" role="tablist" aria-label="Filtr náhrdelníků">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={filter === item.id}
            className={filter === item.id ? "chip active" : "chip"}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <p>V tomhle filtru nic není.</p>
      ) : (
        <div className="grid">
          {visible.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  )
}
