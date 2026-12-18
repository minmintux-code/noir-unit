import { Eye, Heart, Plus } from 'lucide-react'
import { formatPrice } from '../utils/currency'

export default function ProductCard({
  product,
  wishlist = [],
  onToggleWishlist,
  onQuickView,
  onAddToCart,
}) {
  const isSaved = wishlist.includes(product.id)

  return (
    <article className="product-card" data-reveal>
      <div className="product-image-wrap">
        <img className="product-image product-image-primary" src={product.images?.main || product.image} alt={product.name} loading="lazy" />
        <img className="product-image product-image-secondary" src={product.images?.alternate || product.alternate} alt="" loading="lazy" />
        <span className="product-tag">{product.tag}</span>
        <button
          type="button"
          className={`wishlist-button ${isSaved ? 'is-active' : ''}`}
          aria-label={`${isSaved ? 'Remove' : 'Add'} ${product.name} ${isSaved ? 'from' : 'to'} wishlist`}
          aria-pressed={isSaved}
          onClick={() => onToggleWishlist?.(product.id)}
        >
          <Heart size={16} strokeWidth={1.35} fill={isSaved ? 'currentColor' : 'none'} />
        </button>
        <div className="product-actions">
          <button type="button" className="quick-view" onClick={() => onQuickView?.(product)}>
            Quick view <Eye size={13} strokeWidth={1.25} />
          </button>
          <button type="button" className="quick-add" onClick={() => onAddToCart?.(product)}>
            Quick add <Plus size={14} strokeWidth={1.3} />
          </button>
        </div>
      </div>
      <div className="product-info">
        <div>
          <h3>{product.name}</h3>
          <p>{product.category}</p>
        </div>
        <div className="product-price-stack">
          <strong>{formatPrice(product.price)}</strong>
          {product.originalPrice > product.price && <del>{formatPrice(product.originalPrice)}</del>}
        </div>
      </div>
      <div className="product-meta">
        <div className="swatches" aria-label="Available colours">
          {product.colors.map((color) => <span key={color} style={{ backgroundColor: color }} />)}
        </div>
        <span>{product.sizes.join(' · ')}</span>
      </div>
    </article>
  )
}
