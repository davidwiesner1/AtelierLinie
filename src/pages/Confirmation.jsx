import { Link, useParams } from "react-router-dom"
import { useShop } from "../context/ShopContext.jsx"
import { BANK, formatCzk, PAYMENTS, SHIPPING } from "../lib/checkout.js"

export function Confirmation() {
  const { id } = useParams()
  const { getOrder } = useShop()
  const order = getOrder(id)

  if (!order) {
    return (
      <section className="wrap page">
        <h1 className="page-title">Objednávku v tomto prohlížeči nevidíme.</h1>
        <Link to="/nahrdelniky" className="btn">
          Zpět do obchodu
        </Link>
      </section>
    )
  }

  const shipping = SHIPPING.find((item) => item.id === order.shippingId)
  const payment = PAYMENTS.find((item) => item.id === order.paymentId)
  const variable = order.id.replace(/\D/g, "")

  return (
    <section className="wrap page confirm">
      <p className="eyebrow">Objednávka přijata</p>
      <h1 className="page-title">{order.id}</h1>
      <p className="lead narrow">
        Děkujeme, {order.customer.name.split(" ")[0]}. Shrnutí zůstává v tomto prohlížeči. Na {order.customer.email} z
        ukázkového obchodu nic neposíláme.
      </p>

      <div className="confirm-grid">
        <article>
          <h2>Náhrdelníky</h2>
          <ul className="summary-items">
            {order.items.map((item) => (
              <li key={item.id} className="money-row">
                <span>
                  {item.name} × {item.qty}
                </span>
                <span>{formatCzk(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>
          <p className="money-row">
            <span>Doprava</span>
            <strong>{order.shipping === 0 ? "Zdarma" : formatCzk(order.shipping)}</strong>
          </p>
          <p className="money-row">
            <span>Poplatek za platbu</span>
            <strong>{order.fee === 0 ? "Bez poplatku" : formatCzk(order.fee)}</strong>
          </p>
          <p className="money-row total">
            <span>Celkem</span>
            <strong>{formatCzk(order.total)}</strong>
          </p>
        </article>

        <article>
          <h2>{shipping?.name}</h2>
          <p>{shipping?.detail}</p>
          {order.shippingId === "zasilkovna" && <p>{order.customer.pickup}</p>}
          {order.shippingId === "posta" && (
            <p>
              {order.customer.street}
              <br />
              {order.customer.zip} {order.customer.city}
            </p>
          )}
          {order.shippingId === "osobne" && <p>Ateliér Linie, Dělnická 12, Praha 7</p>}
          <p className="muted">{order.customer.phone}</p>
          {order.customer.note && <p className="note">{order.customer.note}</p>}
        </article>

        <article>
          <h2>{payment?.name}</h2>
          {order.paymentId === "prevod" && (
            <>
              <p>Pošlete {formatCzk(order.total)} na ukázkový účet.</p>
              <p className="account">
                {BANK.account}
                <small>Variabilní symbol {variable}</small>
              </p>
            </>
          )}
          {order.paymentId === "dobirka" && <p>Částku {formatCzk(order.total)} zaplatíte při převzetí.</p>}
          {order.paymentId === "karta" && (
            <p>Ukázková platba je označená jako přijatá. Z karty jsme nic nestrhli a číslo karty jsme neuložili.</p>
          )}
        </article>
      </div>
      <Link to="/nahrdelniky" className="btn btn-ghost">
        Zpět do katalogu
      </Link>
    </section>
  )
}
