import { Link } from "react-router-dom"

export function Atelier() {
  return (
    <section className="wrap page prose">
      <p className="eyebrow">Ateliér</p>
      <h1 className="page-title">Malý obchod s korálkovými náhrdelníky.</h1>
      <p className="lead">
        Ateliér Linie skládá náhrdelníky z českého stříbra, křišťálu, drahokamů a říčních perel. V katalogu je dvanáct
        modelů, ne víc. Každý má jednu délku a jeden kámen, ať se dá vybrat bez porovnávání desítek variant.
      </p>
      <p>
        Křišťálové linie jsou průsvitné a tenké. Spinel je tmavý a ostrý. Perly necháváme po jedné, protože každá má
        jiný tvar. Pozlacené kusy jsou pořád stříbro 925, jen s vrstvou zlata.
      </p>
      <p>
        Osobní odběr je na ukázkové adrese Dělnická 12, Praha 7. Není to kamenná prodejna, kterou byste teď navštívili:
        tenhle obchod běží jako ukázka nákupu v prohlížeči.
      </p>
      <p>
        <Link to="/nahrdelniky">Přejít na náhrdelníky</Link>
      </p>
    </section>
  )
}
