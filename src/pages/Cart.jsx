import { Link } from "react-router-dom"
import { NecklaceArt } from "../components/NecklaceArt.jsx"
import { useShop } from "../context/ShopContext.jsx"
import { formatCzk, FREE_SHIPPING_FROM, subtotalOf } from "../lib/checkout.js"

export function Cart() {
  const { lines, setQty, remove } = useShop()
  const subtotal = subtotalOf(lines)
  const remaining = Math.max(0, FREE_SHIPPING_FROM - subtotal)

  if (lines.length === 0) {
    return (
      <section className="wrap page">
        <p className="eyebrow">Košík</p>
        <h1 className="page-title">Košík je prázdný.</h1>
        <p className="lead narrow">Až si vyberete náhrdelník, objeví se tady i cena dopravy v dalším kroku.</p>
        <Link to="/nahrdelniky" className="btn">
          Vybrat náhrdelník
        </Link>
      </section>
    )
  }

  return (
    <section className="wrap page">
      <p className="eyebrow">Košík</p>
      <h1 className="page-title">Vaše náhrdelníky</h1>
      <div className="cart-layout">
        <ul className="cart-list">
          {lines.map((line) => (
            <li key={line.id}>
              <Link to={`/nahrdelnik/${line.id}`} className="cart-art" aria-label={line.name}>
                <NecklaceArt product={line} />
              </Link>
              <div>
                <h2>
                  <Link to={`/nahrdelnik/${line.id}`}>{line.name}</Link>
                </h2>
                <p className="muted">
                  {line.metal} · {formatCzk(line.price)}
                </p>
                <div className="qty">
                  <button type="button" onClick={() => setQty(line.id, line.qty - 1)} aria-label={`Ubrat ${line.name}`}>
                    −
                  </button>
                  <span>{line.qty}</span>
                  <button type="button" onClick={() => setQty(line.id, line.qty + 1)} aria-label={`Přidat ${line.name}`}>
                    +
                  </button>
                </div>
                <button type="button" className="text-button" onClick={() => remove(line.id)}>
                  Odebrat
                </button>
              </div>
              <strong>{formatCzk(line.price * line.qty)}</strong>
            </li>
          ))}
        </ul>
        <aside className="summary">
          <h2>Souhrn</h2>
          <p>
            <span>Mezisoučet</span>
            <strong>{formatCzk(subtotal)}</strong>
          </p>
          <p className="muted">
            {remaining === 0
              ? "Doprava bude zdarma."
              : `Do dopravy zdarma zbývá ${formatCzk(remaining)}.`}
          </p>
          <Link to="/pokladna" className="btn">
            Pokračovat k pokladně
          </Link>
        </aside>
      </div>
    </section>
  )
}
