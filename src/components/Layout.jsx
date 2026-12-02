import { Link, NavLink, Outlet } from "react-router-dom"
import { useShop } from "../context/ShopContext.jsx"

export function Layout() {
  const { count } = useShop()

  return (
    <>
      <a className="skip" href="#obsah">
        Přeskočit na obsah
      </a>
      <div className="announce">Doprava zdarma od 3 000 Kč · V katalogu je dvanáct náhrdelníků</div>
      <header className="header">
        <div className="wrap header-inner">
          <Link to="/" className="logo">
            Linie
            <span>ateliér</span>
          </Link>
          <nav>
            <NavLink to="/nahrdelniky">Náhrdelníky</NavLink>
            <NavLink to="/atelier" className={({ isActive }) => (isActive ? "nav-extra active" : "nav-extra")}>
              Ateliér
            </NavLink>
            <NavLink to="/doprava" className={({ isActive }) => (isActive ? "nav-extra active" : "nav-extra")}>
              Doprava a platba
            </NavLink>
            <NavLink to="/kosik" className="cart-link">
              Košík <span>{count}</span>
            </NavLink>
          </nav>
        </div>
      </header>
      <main id="obsah">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="wrap footer-grid">
          <div>
            <p className="logo footer-logo">
              Linie
              <span>ateliér</span>
            </p>
            <p className="muted">Korálkové náhrdelníky z křišťálu, drahokamů a perel. Malý katalog, dvanáct kusů.</p>
          </div>
          <div>
            <p className="eyebrow">Obchod</p>
            <Link to="/nahrdelniky">Náhrdelníky</Link>
            <Link to="/kosik">Košík</Link>
            <Link to="/pokladna">Pokladna</Link>
          </div>
          <div>
            <p className="eyebrow">Informace</p>
            <Link to="/atelier">Ateliér</Link>
            <Link to="/doprava">Doprava a platba</Link>
          </div>
        </div>
        <p className="wrap fineprint">
          Ukázkový obchod. Objednávka zůstane v tomto prohlížeči a platba kartou se nikam neodesílá.
        </p>
      </footer>
    </>
  )
}
