import { Link } from "react-router-dom"
import { ProductCard } from "../components/ProductCard.jsx"
import { NecklaceArt } from "../components/NecklaceArt.jsx"
import { useShop } from "../context/ShopContext.jsx"

export function Home() {
  const { products } = useShop()
  const hero = products[0]
  const featured = ["cerny-spinel", "ricni-perla", "dvojita-tecka"].map((id) => products.find((item) => item.id === id))

  return (
    <>
      <section className="wrap hero">
        <div>
          <p className="eyebrow">Praha · dvanáct modelů</p>
          <h1>Korálkové náhrdelníky, které zůstanou v jedné linii.</h1>
          <p className="lead">
            Křišťál, spinel, perly a pár barevných kamenů. Stříbro 925 nebo pozlacené stříbro. Katalog je schválně malý,
            ať se z něj dá vybrat bez listování desítkami variant.
          </p>
          <div className="hero-actions">
            <Link to="/nahrdelniky" className="btn">
              Prohlédnout náhrdelníky
            </Link>
            <Link to="/doprava" className="btn btn-ghost">
              Doprava a platba
            </Link>
          </div>
        </div>
        <Link to={`/nahrdelnik/${hero.id}`} className="hero-art" aria-label={hero.name}>
          <NecklaceArt product={hero} />
        </Link>
      </section>

      <section className="wrap promise">
        <p>Stříbro 925</p>
        <p>Křišťál, kameny, perly</p>
        <p>Doprava zdarma od 3 000 Kč</p>
        <p>Dobírka, převod nebo karta</p>
      </section>

      <section className="wrap page">
        <div className="section-head">
          <div>
            <p className="eyebrow">Vybrané kusy</p>
            <h2>Tři, od kterých se dá začít.</h2>
          </div>
          <Link to="/nahrdelniky">Celý katalog</Link>
        </div>
        <div className="grid">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="wrap steps">
        <article>
          <p className="eyebrow">01</p>
          <h3>Vyberete náhrdelník</h3>
          <p>V košíku jde změnit počet kusů. Od jednoho kusu po pět od modelu.</p>
        </article>
        <article>
          <p className="eyebrow">02</p>
          <h3>Zvolíte dopravu</h3>
          <p>Zásilkovna, Česká pošta na adresu, nebo osobní odběr v Praze 7.</p>
        </article>
        <article>
          <p className="eyebrow">03</p>
          <h3>Zaplatíte jednoduše</h3>
          <p>Dobírka, bankovní převod, nebo ukázková karta. Číslo karty se neukládá.</p>
        </article>
      </section>
    </>
  )
}
