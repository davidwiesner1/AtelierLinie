import assert from "node:assert/strict"
import test from "node:test"
import { products } from "../src/data/products.js"
import {
  buildOrder,
  luhn,
  shippingCost,
  summarize,
  validateCheckout,
} from "../src/lib/checkout.js"

const now = new Date("2026-06-01T10:00:00Z")

function form(overrides = {}) {
  return {
    name: "Anna Nováková",
    email: "anna@example.com",
    phone: "+420 777 123 456",
    street: "",
    city: "",
    zip: "",
    pickup: "Zásilkovna Praha 7",
    note: "",
    shipping: "zasilkovna",
    payment: "prevod",
    card: "",
    expiry: "",
    cvc: "",
    ...overrides,
  }
}

test("katalog má nejvýše 15 unikátních náhrdelníků", () => {
  assert.ok(products.length >= 1)
  assert.ok(products.length <= 15)
  assert.equal(new Set(products.map((product) => product.id)).size, products.length)
  for (const product of products) {
    assert.ok(product.price > 0)
    assert.ok(product.name.length > 0)
    assert.ok(["kristal", "kamen", "perla"].includes(product.group))
  }
})

test("doprava je zdarma od 3000 Kč, osobní odběr vždy", () => {
  assert.equal(shippingCost("zasilkovna", 2200), 79)
  assert.equal(shippingCost("posta", 2999), 129)
  assert.equal(shippingCost("posta", 3000), 0)
  assert.equal(shippingCost("osobne", 500), 0)
})

test("dobírka přidá poplatek a pošta chce adresu", () => {
  const errors = validateCheckout(form({ shipping: "posta", payment: "dobirka", pickup: "" }), now).errors
  assert.ok(errors.street)
  assert.ok(errors.zip)

  const valid = form({
    shipping: "posta",
    payment: "dobirka",
    street: "Dělnická 12",
    city: "Praha",
    zip: "170 00",
  })
  assert.equal(validateCheckout(valid, now).ok, true)
  const money = summarize([{ price: 2200, qty: 1 }], valid)
  assert.equal(money.shipping, 129)
  assert.equal(money.fee, 40)
  assert.equal(money.total, 2369)
})

test("karta se zkontroluje a do objednávky se neuloží", () => {
  const bad = validateCheckout(form({ payment: "karta", card: "1234", expiry: "01/20", cvc: "12" }), now)
  assert.equal(bad.ok, false)
  assert.ok(bad.errors.card)
  assert.ok(bad.errors.expiry)
  assert.ok(bad.errors.cvc)

  const cardForm = form({
    payment: "karta",
    card: "4242 4242 4242 4242",
    expiry: "12/30",
    cvc: "123",
  })
  assert.equal(luhn("4242424242424242"), true)
  const order = buildOrder([{ id: "kristalova-linie", qty: 1 }], products, cardForm, [], now)
  const saved = JSON.stringify(order)
  assert.equal(saved.includes("4242424242424242"), false)
  assert.equal(order.card, undefined)
  assert.equal(order.cvc, undefined)
  assert.equal(order.paymentId, "karta")
  assert.equal(order.items[0].name, "Křišťálová linie")
  assert.equal(order.total, 2279)
  assert.equal(order.customer.pickup, "Zásilkovna Praha 7")
})

test("prázdný košík objednávku nevytvoří", () => {
  assert.throws(() => buildOrder([], products, form(), [], now), /Košík je prázdný/)
})
