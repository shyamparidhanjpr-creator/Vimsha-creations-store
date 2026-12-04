import { isPurchasable, isLightHex } from '../../utils/variants'

// Colour swatches for a product's active variants. Renders nothing for 0 or 1 variant.
// size: 'sm' (product cards) | 'lg' (product page / quick view, shows names)
function ColorSwatches({ product, variants, selectedId, onSelect, size = 'sm' }) {
  if (!variants || variants.length < 2) return null
  return (
    <div className={`color-swatches color-swatches--${size}`} role="radiogroup" aria-label="Choose colour">
      {variants.map(v => {
        const available = isPurchasable(product, v)
        const selected = v.id === selectedId
        return (
          <button
            key={v.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`${v.name}${available ? '' : ' (out of stock)'}`}
            title={`${v.name}${available ? '' : ' – out of stock'}`}
            className={`swatch${selected ? ' selected' : ''}${available ? '' : ' unavailable'}${isLightHex(v.hex) ? ' light' : ''}`}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onSelect(v) }}
          >
            <span className="swatch-dot" style={{ background: v.hex }}></span>
            {size === 'lg' && <span className="swatch-name">{v.name}</span>}
          </button>
        )
      })}
    </div>
  )
}

export default ColorSwatches
