export const FREE_SHIPPING_FROM = 3000

export const SHIPPING = [
  {
    id: "zasilkovna",
    name: "Zásilkovna",
    detail: "Výdejní místo",
    price: 79,
    eta: "2–3 pracovní dny",
  },
  {
    id: "posta",
    name: "Česká pošta",
    detail: "Balík na adresu",
    price: 129,
    eta: "2–4 pracovní dny",
  },
  {
    id: "osobne",
    name: "Osobní odběr",
    detail: "Ateliér, Praha 7",
    price: 0,
    eta: "po domluvě e-mailem",
  },
]

export const PAYMENTS = [
  {
    id: "dobirka",
    name: "Dobírka",
    fee: 40,
    note: "Částku zaplatíte při převzetí.",
  },
  {
    id: "prevod",
    name: "Bankovní převod",
    fee: 0,
    note: "Instrukce ukážeme hned po odeslání objednávky.",
  },
  {
    id: "karta",
    name: "Platební karta",
    fee: 0,
    note: "Ukázková platba. Číslo karty se neukládá a z karty se nic nestrhne.",
  },
]

export const BANK = {
  account: "2901234567/2010",
  label: "Ukázkový účet",
}

export function formatCzk(value) {
  return new Intl.NumberFormat("cs-CZ", {
    style: "currency",
    currency: "CZK",
    maximumFractionDigits: 0,
  }).format(value)
}

export function subtotalOf(lines) {
  return lines.reduce((sum, line) => sum + line.price * line.qty, 0)
}

export function shippingCost(methodId, subtotal) {
  const method = SHIPPING.find((item) => item.id === methodId)
  if (!method || method.price === 0) return 0
  if (subtotal >= FREE_SHIPPING_FROM) return 0
  return method.price
}

export function paymentFee(methodId) {
  const method = PAYMENTS.find((item) => item.id === methodId)
  return method ? method.fee : 0
}

export function summarize(lines, form) {
  const subtotal = subtotalOf(lines)
  const shipping = shippingCost(form.shipping, subtotal)
  const fee = paymentFee(form.payment)
  return {
    subtotal,
    shipping,
    fee,
    total: subtotal + shipping + fee,
    freeShipping: subtotal >= FREE_SHIPPING_FROM,
  }
}

export function luhn(number) {
  let sum = 0
  let alternate = false
  for (let i = number.length - 1; i >= 0; i -= 1) {
    let digit = Number(number[i])
    if (Number.isNaN(digit)) return false
    if (alternate) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    alternate = !alternate
  }
  return sum % 10 === 0 && number.length > 0
}

export function parseExpiry(value, now = new Date()) {
  const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec((value || "").trim())
  if (!match) return null
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  if (month < 1 || month > 12) return null
  const expires = new Date(year, month, 1)
  if (expires <= now) return null
  return { month, year }
}

export function validateCheckout(form, now = new Date()) {
  const errors = {}
  const name = (form.name || "").trim()
  const email = (form.email || "").trim()
  const phone = (form.phone || "").replace(/\s/g, "")

  if (name.length < 3) errors.name = "Napište jméno a příjmení."
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "E-mail nevypadá správně."
  if (phone.replace(/\D/g, "").length < 9) errors.phone = "Telefon potřebuje aspoň 9 číslic."
  if (!SHIPPING.some((item) => item.id === form.shipping)) errors.shipping = "Vyberte dopravu."
  if (!PAYMENTS.some((item) => item.id === form.payment)) errors.payment = "Vyberte platbu."

  if (form.shipping === "posta") {
    if ((form.street || "").trim().length < 3) errors.street = "Doplňte ulici a číslo."
    if ((form.city || "").trim().length < 2) errors.city = "Doplňte město."
    if (!/^\d{3}\s?\d{2}$/.test((form.zip || "").trim())) errors.zip = "PSČ ve tvaru 110 00."
  }

  if (form.shipping === "zasilkovna" && (form.pickup || "").trim().length < 3) {
    errors.pickup = "Napište výdejní místo."
  }

  if (form.payment === "karta") {
    const card = (form.card || "").replace(/\s/g, "")
    if (!/^\d{16}$/.test(card) || !luhn(card)) errors.card = "Číslo karty nesedí."
    if (!parseExpiry(form.expiry, now)) errors.expiry = "Platnost ve tvaru MM/RR. Karta nesmí být prošlá."
    if (!/^\d{3}$/.test((form.cvc || "").trim())) errors.cvc = "CVC jsou 3 číslice."
  }

  return { ok: Object.keys(errors).length === 0, errors }
}

function nextId(existing) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const id = `LN-${1000 + Math.floor(Math.random() * 9000)}`
    if (!existing.some((order) => order.id === id)) return id
  }
  return `LN-${Date.now()}`
}

export function buildOrder(cart, catalog, form, existing = [], now = new Date()) {
  const check = validateCheckout(form, now)
  if (!check.ok) {
    const error = new Error("Neplatná objednávka")
    error.errors = check.errors
    throw error
  }

  const items = cart
    .map((item) => {
      const product = catalog.find((entry) => entry.id === item.id)
      if (!product || item.qty < 1) return null
      return {
        id: product.id,
        name: product.name,
        price: product.price,
        qty: Math.min(5, item.qty),
      }
    })
    .filter(Boolean)

  if (items.length === 0) {
    throw new Error("Košík je prázdný")
  }

  const money = summarize(items, form)
  return {
    id: nextId(existing),
    createdAt: now.toISOString(),
    items,
    customer: {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      street: (form.street || "").trim(),
      city: (form.city || "").trim(),
      zip: (form.zip || "").trim(),
      pickup: (form.pickup || "").trim(),
      note: (form.note || "").trim(),
    },
    shippingId: form.shipping,
    paymentId: form.payment,
    subtotal: money.subtotal,
    shipping: money.shipping,
    fee: money.fee,
    total: money.total,
  }
}
