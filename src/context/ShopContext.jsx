import { createContext, useContext, useEffect, useMemo, useState } from "react"
import { products } from "../data/products.js"
import { buildOrder } from "../lib/checkout.js"

const ShopContext = createContext(null)
const CART_KEY = "linie.cart"
const ORDER_KEY = "linie.orders"

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => load(CART_KEY, []))
  const [orders, setOrders] = useState(() => load(ORDER_KEY, []))

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    localStorage.setItem(ORDER_KEY, JSON.stringify(orders))
  }, [orders])

  const value = useMemo(() => {
    const lines = cart
      .map((item) => {
        const product = products.find((entry) => entry.id === item.id)
        return product ? { ...product, qty: item.qty } : null
      })
      .filter(Boolean)

    function add(id) {
      setCart((current) => {
        const found = current.find((item) => item.id === id)
        if (!found) return [...current, { id, qty: 1 }]
        return current.map((item) => (item.id === id ? { ...item, qty: Math.min(5, item.qty + 1) } : item))
      })
    }

    function setQty(id, qty) {
      setCart((current) => {
        if (qty <= 0) return current.filter((item) => item.id !== id)
        return current.map((item) => (item.id === id ? { ...item, qty: Math.min(5, qty) } : item))
      })
    }

    function remove(id) {
      setCart((current) => current.filter((item) => item.id !== id))
    }

    function placeOrder(form) {
      const order = buildOrder(cart, products, form, orders)
      const next = [order, ...orders]
      localStorage.setItem(ORDER_KEY, JSON.stringify(next))
      setOrders(next)
      setCart([])
      return order
    }

    function getOrder(id) {
      return orders.find((order) => order.id === id) || load(ORDER_KEY, []).find((order) => order.id === id) || null
    }

    return {
      products,
      lines,
      count: lines.reduce((sum, line) => sum + line.qty, 0),
      add,
      setQty,
      remove,
      placeOrder,
      getOrder,
    }
  }, [cart, orders])

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  const value = useContext(ShopContext)
  if (!value) throw new Error("useShop musí být uvnitř ShopProvider")
  return value
}
