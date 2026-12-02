import { Route, Routes } from "react-router-dom"
import { Layout } from "./components/Layout.jsx"
import { Atelier } from "./pages/Atelier.jsx"
import { Cart } from "./pages/Cart.jsx"
import { Catalog } from "./pages/Catalog.jsx"
import { Checkout } from "./pages/Checkout.jsx"
import { Confirmation } from "./pages/Confirmation.jsx"
import { Home } from "./pages/Home.jsx"
import { Product } from "./pages/Product.jsx"
import { Shipping } from "./pages/Shipping.jsx"
import { Link } from "react-router-dom"

function NotFound() {
  return (
    <section className="wrap page">
      <p className="eyebrow">404</p>
      <h1 className="page-title">Tahle stránka tu není.</h1>
      <Link to="/nahrdelniky" className="btn">
        Zpět k náhrdelníkům
      </Link>
    </section>
  )
}

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="nahrdelniky" element={<Catalog />} />
        <Route path="nahrdelnik/:id" element={<Product />} />
        <Route path="kosik" element={<Cart />} />
        <Route path="pokladna" element={<Checkout />} />
        <Route path="objednavka/:id" element={<Confirmation />} />
        <Route path="atelier" element={<Atelier />} />
        <Route path="doprava" element={<Shipping />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
