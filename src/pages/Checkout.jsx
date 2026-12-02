import { useRef, useState } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { useShop } from "../context/ShopContext.jsx"
import {
  formatCzk,
  PAYMENTS,
  SHIPPING,
  summarize,
  validateCheckout,
} from "../lib/checkout.js"

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  street: "",
  city: "",
  zip: "",
  pickup: "",
  note: "",
  shipping: "zasilkovna",
  payment: "prevod",
  card: "",
  expiry: "",
  cvc: "",
}

function Field({ id, label, error, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <p className="error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}

export function Checkout() {
  const { lines, placeOrder } = useShop()
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const submitted = useRef(false)

  if (lines.length === 0) {
    if (!submitted.current) return <Navigate to="/kosik" replace />
    return null
  }

  const money = summarize(lines, form)

  function update(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => {
      if (!current[name]) return current
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  function submit(event) {
    event.preventDefault()
    const check = validateCheckout(form)
    setErrors(check.errors)
    if (!check.ok) return
    submitted.current = true
    const order = placeOrder(form)
    navigate(`/objednavka/${order.id}`)
  }

  return (
    <section className="wrap page">
      <p className="eyebrow">Pokladna</p>
      <h1 className="page-title">Objednávka</h1>
      <form className="checkout" onSubmit={submit} noValidate>
        <div className="checkout-main">
          <fieldset>
            <legend>Kontakt</legend>
            <Field id="name" label="Jméno a příjmení" error={errors.name}>
              <input id="name" name="name" value={form.name} onChange={update} autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} />
            </Field>
            <div className="split">
              <Field id="email" label="E-mail" error={errors.email}>
                <input id="email" name="email" type="email" value={form.email} onChange={update} autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} />
              </Field>
              <Field id="phone" label="Telefon" error={errors.phone}>
                <input id="phone" name="phone" value={form.phone} onChange={update} autoComplete="tel" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "phone-error" : undefined} />
              </Field>
            </div>
          </fieldset>

          <fieldset>
            <legend>Doprava</legend>
            <div className="choices">
              {SHIPPING.map((method) => (
                <label key={method.id} className={form.shipping === method.id ? "choice active" : "choice"}>
                  <input type="radio" name="shipping" value={method.id} checked={form.shipping === method.id} onChange={update} />
                  <span>
                    <strong>{method.name}</strong>
                    <small>
                      {method.detail} · {method.eta}
                    </small>
                  </span>
                  <b>{method.price === 0 ? "Zdarma" : formatCzk(money.freeShipping ? 0 : method.price)}</b>
                </label>
              ))}
            </div>
            {errors.shipping && <p className="error">{errors.shipping}</p>}

            {form.shipping === "zasilkovna" && (
              <Field id="pickup" label="Výdejní místo" error={errors.pickup}>
                <input id="pickup" name="pickup" value={form.pickup} onChange={update} placeholder="Například Zásilkovna, Praha 7, Dělnická" aria-invalid={Boolean(errors.pickup)} aria-describedby={errors.pickup ? "pickup-error" : undefined} />
              </Field>
            )}

            {form.shipping === "posta" && (
              <>
                <Field id="street" label="Ulice a číslo" error={errors.street}>
                  <input id="street" name="street" value={form.street} onChange={update} autoComplete="street-address" aria-invalid={Boolean(errors.street)} aria-describedby={errors.street ? "street-error" : undefined} />
                </Field>
                <div className="split">
                  <Field id="city" label="Město" error={errors.city}>
                    <input id="city" name="city" value={form.city} onChange={update} autoComplete="address-level2" aria-invalid={Boolean(errors.city)} aria-describedby={errors.city ? "city-error" : undefined} />
                  </Field>
                  <Field id="zip" label="PSČ" error={errors.zip}>
                    <input id="zip" name="zip" value={form.zip} onChange={update} autoComplete="postal-code" aria-invalid={Boolean(errors.zip)} aria-describedby={errors.zip ? "zip-error" : undefined} />
                  </Field>
                </div>
              </>
            )}

            {form.shipping === "osobne" && (
              <p className="note">Osobní odběr na ukázkové adrese: Ateliér Linie, Dělnická 12, Praha 7. Ozveme se e-mailem s časem.</p>
            )}
          </fieldset>

          <fieldset>
            <legend>Platba</legend>
            <div className="choices">
              {PAYMENTS.map((method) => (
                <label key={method.id} className={form.payment === method.id ? "choice active" : "choice"}>
                  <input type="radio" name="payment" value={method.id} checked={form.payment === method.id} onChange={update} />
                  <span>
                    <strong>{method.name}</strong>
                    <small>{method.note}</small>
                  </span>
                  <b>{method.fee ? `+ ${formatCzk(method.fee)}` : "Bez poplatku"}</b>
                </label>
              ))}
            </div>
            {errors.payment && <p className="error">{errors.payment}</p>}

            {form.payment === "karta" && (
              <div className="card-box">
                <p className="note">Zkuste 4242 4242 4242 4242, platnost 12/30 a CVC 123. Údaje zůstanou jen v tomto formuláři.</p>
                <Field id="card" label="Číslo karty" error={errors.card}>
                  <input id="card" name="card" inputMode="numeric" autoComplete="cc-number" value={form.card} onChange={update} aria-invalid={Boolean(errors.card)} aria-describedby={errors.card ? "card-error" : undefined} />
                </Field>
                <div className="split">
                  <Field id="expiry" label="Platnost" error={errors.expiry}>
                    <input id="expiry" name="expiry" autoComplete="cc-exp" placeholder="MM/RR" value={form.expiry} onChange={update} aria-invalid={Boolean(errors.expiry)} aria-describedby={errors.expiry ? "expiry-error" : undefined} />
                  </Field>
                  <Field id="cvc" label="CVC" error={errors.cvc}>
                    <input id="cvc" name="cvc" inputMode="numeric" autoComplete="cc-csc" value={form.cvc} onChange={update} aria-invalid={Boolean(errors.cvc)} aria-describedby={errors.cvc ? "cvc-error" : undefined} />
                  </Field>
                </div>
              </div>
            )}
          </fieldset>

          <Field id="note" label="Poznámka k objednávce" error={null}>
            <textarea id="note" name="note" rows="3" value={form.note} onChange={update} />
          </Field>
        </div>

        <aside className="summary">
          <h2>Objednávka</h2>
          <ul className="summary-items">
            {lines.map((line) => (
              <li key={line.id} className="money-row">
                <span>
                  {line.name} × {line.qty}
                </span>
                <span>{formatCzk(line.price * line.qty)}</span>
              </li>
            ))}
          </ul>
          <p>
            <span>Doprava</span>
            <strong>{money.shipping === 0 ? "Zdarma" : formatCzk(money.shipping)}</strong>
          </p>
          <p>
            <span>Platba</span>
            <strong>{money.fee === 0 ? "Bez poplatku" : formatCzk(money.fee)}</strong>
          </p>
          <p className="total">
            <span>Celkem</span>
            <strong>{formatCzk(money.total)}</strong>
          </p>
          {Object.keys(errors).length > 0 && <p className="error">Zkontrolujte zvýrazněná pole.</p>}
          <button type="submit" className="btn">
            Objednat
          </button>
          <Link to="/kosik">Zpět do košíku</Link>
        </aside>
      </form>
    </section>
  )
}
