import { useId } from "react"

function pointOnCurve(t, start, control, end) {
  const u = 1 - t
  return {
    x: u * u * start.x + 2 * u * t * control.x + t * t * end.x,
    y: u * u * start.y + 2 * u * t * control.y + t * t * end.y,
  }
}

function tangentAngle(t, start, control, end) {
  const u = 1 - t
  const x = 2 * u * (control.x - start.x) + 2 * t * (end.x - control.x)
  const y = 2 * u * (control.y - start.y) + 2 * t * (end.y - control.y)
  return (Math.atan2(y, x) * 180) / Math.PI
}

function strandGeometry(product, offsetY) {
  const drop = product.lengthCm >= 60 ? 250 : 188
  const start = { x: 36, y: 58 + offsetY }
  const end = { x: 284, y: 58 + offsetY }
  const control = { x: 160, y: 58 + offsetY + drop }
  const count = product.pattern === "pearl" ? 11 : product.pattern === "pendant" ? 13 : 15
  const beads = Array.from({ length: count }, (_, index) => {
    const t = count === 1 ? 0.5 : index / (count - 1)
    return { index, t, ...pointOnCurve(t, start, control, end) }
  })
  return { start, control, end, beads }
}

function Bead({ bead, product, center, metalId, stoneId, start, control, end }) {
  const isCenter = bead.index === center
  const angle = tangentAngle(bead.t, start, control, end)
  const tube = product.pattern === "line" && !isCenter && bead.index % 2 === 0

  if (tube) {
    return (
      <g transform={`translate(${bead.x} ${bead.y}) rotate(${angle})`}>
        <rect x="-11" y="-2.3" width="22" height="4.6" rx="2.2" fill={`url(#${metalId})`} stroke="#1a1714" strokeOpacity="0.4" strokeWidth="0.8" />
      </g>
    )
  }

  const radius = isCenter && product.pattern === "pearl" ? 16 : isCenter && product.pattern !== "pendant" ? 7.5 : 4.6
  const stoneBead =
    product.pattern === "pearl"
      ? isCenter
      : product.pattern === "pendant"
        ? false
        : isCenter || bead.index % 2 === 1
  return (
    <g>
      <circle cx={bead.x} cy={bead.y} r={radius} fill={`url(#${stoneBead ? stoneId : metalId})`} stroke="#1a1714" strokeOpacity="0.38" strokeWidth="0.9" />
      <ellipse
        cx={bead.x - radius * 0.28}
        cy={bead.y - radius * 0.34}
        rx={radius * 0.32}
        ry={radius * 0.2}
        fill="#fff"
        opacity="0.6"
      />
    </g>
  )
}

function Pendant({ x, y, metalId, stoneId }) {
  return (
    <g>
      <rect x={x - 3} y={y + 6} width="6" height="10" rx="1.5" fill={`url(#${metalId})`} />
      <path
        d={`M ${x} ${y + 16} C ${x + 18} ${y + 28}, ${x + 16} ${y + 52}, ${x} ${y + 66} C ${x - 16} ${y + 52}, ${x - 18} ${y + 28}, ${x} ${y + 16}`}
        fill={`url(#${stoneId})`}
        stroke="#1a1714"
        strokeOpacity="0.35"
        strokeWidth="0.9"
      />
      <ellipse cx={x - 4} cy={y + 30} rx="3.2" ry="2" fill="#fff" opacity="0.45" />
    </g>
  )
}

export function NecklaceArt({ product }) {
  const uid = useId().replace(/:/g, "")
  const metalId = `metal-${uid}`
  const stoneId = `stone-${uid}`
  const primary = strandGeometry(product, 0)
  const secondary = product.double ? strandGeometry(product, 22) : null
  const center = Math.floor(primary.beads.length / 2)
  const curve = (strand) => `M ${strand.start.x} ${strand.start.y} Q ${strand.control.x} ${strand.control.y} ${strand.end.x} ${strand.end.y}`

  return (
    <svg className="necklace" viewBox="0 0 320 420" role="img" aria-label={`${product.name}, ${product.stone}, ${product.metal}`}>
      <defs>
        <linearGradient id={metalId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={product.metalTone[0]} />
          <stop offset="48%" stopColor={product.metalTone[1]} />
          <stop offset="100%" stopColor={product.metalTone[2]} />
        </linearGradient>
        <radialGradient id={stoneId} cx="32%" cy="28%" r="78%">
          <stop offset="0%" stopColor={product.stoneTone[0]} />
          <stop offset="52%" stopColor={product.stoneTone[1]} />
          <stop offset="100%" stopColor={product.stoneTone[2]} />
        </radialGradient>
      </defs>
      <rect width="320" height="420" fill={product.ground} />
      <circle cx="160" cy="168" r="128" fill={product.glow} />
      <path d={curve(primary)} fill="none" stroke="#1a1714" strokeOpacity="0.45" strokeWidth="1.25" />
      {secondary && <path d={curve(secondary)} fill="none" stroke="#1a1714" strokeOpacity="0.4" strokeWidth="1.1" />}
      <circle cx={primary.start.x} cy={primary.start.y} r="3.2" fill={`url(#${metalId})`} />
      <circle cx={primary.end.x} cy={primary.end.y} r="3.2" fill={`url(#${metalId})`} />
      {secondary?.beads.map((bead) => (
        <circle key={`b-${bead.index}`} cx={bead.x} cy={bead.y} r="3.4" fill={bead.index % 2 ? `url(#${stoneId})` : `url(#${metalId})`} stroke="#1a1714" strokeOpacity="0.35" strokeWidth="0.7" />
      ))}
      {primary.beads.map((bead) => (
        <Bead
          key={bead.index}
          bead={bead}
          product={product}
          center={center}
          metalId={metalId}
          stoneId={stoneId}
          start={primary.start}
          control={primary.control}
          end={primary.end}
        />
      ))}
      {product.pattern === "pendant" && (
        <Pendant x={primary.beads[center].x} y={primary.beads[center].y} metalId={metalId} stoneId={stoneId} />
      )}
    </svg>
  )
}
