import { PAYMENTS, SHIPPING, formatCzk, FREE_SHIPPING_FROM } from "../lib/checkout.js"

export function Shipping() {
  return (
    <section className="wrap page prose">
      <p className="eyebrow">Doprava a platba</p>
      <h1 className="page-title">Jednoduše, ve třech krocích.</h1>
      <p className="lead">
        Nad {formatCzk(FREE_SHIPPING_FROM)} je Zásilkovna i Česká pošta zdarma. Osobní odběr je zdarma vždy. Dobírka má
        poplatek {formatCzk(40)}.
      </p>
      <div className="info-grid">
        {SHIPPING.map((method) => (
          <article key={method.id}>
            <h2>{method.name}</h2>
            <p>{method.detail}</p>
            <p className="muted">{method.eta}</p>
            <strong>{method.price === 0 ? "Zdarma" : formatCzk(method.price)}</strong>
          </article>
        ))}
      </div>
      <h2>Platba</h2>
      <div className="info-grid">
        {PAYMENTS.map((method) => (
          <article key={method.id}>
            <h2>{method.name}</h2>
            <p>{method.note}</p>
            <strong>{method.fee ? `Poplatek ${formatCzk(method.fee)}` : "Bez poplatku"}</strong>
          </article>
        ))}
      </div>
      <p>
        Převod používá ukázkový účet, který nikam nevede. U karty kontrolujeme jen tvar čísla, platnost a CVC. Číslo se
        neukládá a platba se neposílá do banky. Objednávka zůstane v prohlížeči, ve kterém jste ji odeslali.
      </p>
    </section>
  )
}
