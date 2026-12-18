import { useMemo, useState } from 'react'
import { ArrowDown, ArrowRight, SlidersHorizontal } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'

const priceMatches = (product, value) => {
  if (value === 'under-2500') return product.price < 2500
  if (value === '2500-5000') return product.price >= 2500 && product.price <= 5000
  if (value === 'over-5000') return product.price > 5000
  return true
}

export default function CategoryPage({
  page,
  products,
  wishlist,
  onToggleWishlist,
  onQuickView,
  onAddToCart,
}) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [sizeFilter, setSizeFilter] = useState('all')
  const [priceFilter, setPriceFilter] = useState('all')
  const [sortMode, setSortMode] = useState('featured')
  const selectedCategory = searchParams.get('category') || 'all'

  const categoryProducts = useMemo(() => products.filter((product) => {
    const matchesDepartment = page.departments.includes(product.department)
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory
    return matchesDepartment && matchesCategory
  }), [page.departments, products, selectedCategory])

  const filteredProducts = useMemo(() => {
    const next = categoryProducts.filter((product) => (
      (sizeFilter === 'all' || product.sizes.includes(sizeFilter))
      && priceMatches(product, priceFilter)
    ))

    return [...next].sort((first, second) => {
      if (sortMode === 'price-low') return first.price - second.price
      if (sortMode === 'price-high') return second.price - first.price
      if (sortMode === 'bestselling') return Number(second.bestseller) - Number(first.bestseller)
      return Number(second.featured) - Number(first.featured)
    })
  }, [categoryProducts, priceFilter, sizeFilter, sortMode])

  const categoryTitle = selectedCategory === 'all' ? page.label : selectedCategory

  return (
    <div className="category-page-content">
      <section className="category-hero" style={{ '--category-accent': page.accent }}>
        <img src={page.image} alt={`${page.label} editorial campaign`} />
        <div className="category-hero-shade" />
        <div className="category-hero-copy">
          <p className="eyebrow">{page.eyebrow}</p>
          <h1>{page.title.split('\n').map((line) => <span key={line}>{line}</span>)}</h1>
          <p>{page.description}</p>
          <a className="category-scroll" href="#category-catalog">
            Explore the edit <ArrowDown size={15} strokeWidth={1.25} />
          </a>
        </div>
        <span className="category-hero-mark">NOIR / {page.slug.toUpperCase()}</span>
      </section>

      <section className="category-intro section-pad">
        <div>
          <p className="eyebrow ink-eyebrow" data-reveal>The {page.label.toLowerCase()} edit</p>
          <h2 data-reveal>Quiet forms.<br /><em>Lasting presence.</em></h2>
        </div>
        <p className="category-intro-copy" data-reveal>Designed to be lived in, kept close and returned to. Each piece is made to hold its shape in a changing wardrobe.</p>
      </section>

      <section className="category-catalog section-pad" id="category-catalog">
        <div className="category-catalog-head">
          <div>
            <p className="eyebrow ink-eyebrow" data-reveal>Browse / {page.label}</p>
            <h2 data-reveal>{categoryTitle}</h2>
          </div>
          <span data-reveal>{filteredProducts.length} units</span>
        </div>
        <div className="category-tabs" role="tablist" aria-label={`${page.label} subcategories`}>
          <button type="button" className={selectedCategory === 'all' ? 'is-active' : ''} onClick={() => setSearchParams({})}>All {page.label}</button>
          {page.subcategories.map((category) => (
            <button
              type="button"
              className={selectedCategory === category ? 'is-active' : ''}
              key={category}
              onClick={() => setSearchParams({ category })}
            >
              {category}
            </button>
          ))}
        </div>
        <div className="category-toolbar">
          <span><SlidersHorizontal size={14} strokeWidth={1.2} /> Refine the edit</span>
          <div>
            <label>
              <span>Size</span>
              <select value={sizeFilter} onChange={(event) => setSizeFilter(event.target.value)}>
                <option value="all">All sizes</option>
                <option value="XS">XS</option>
                <option value="S">S</option>
                <option value="M">M</option>
                <option value="L">L</option>
                <option value="XL">XL</option>
                <option value="UK 6">UK 6</option>
                <option value="UK 7">UK 7</option>
                <option value="UK 8">UK 8</option>
                <option value="UK 9">UK 9</option>
              </select>
            </label>
            <label>
              <span>Price</span>
              <select value={priceFilter} onChange={(event) => setPriceFilter(event.target.value)}>
                <option value="all">All prices</option>
                <option value="under-2500">Under ₹2,500</option>
                <option value="2500-5000">₹2,500 — ₹5,000</option>
                <option value="over-5000">Over ₹5,000</option>
              </select>
            </label>
            <label>
              <span>Sort</span>
              <select value={sortMode} onChange={(event) => setSortMode(event.target.value)}>
                <option value="featured">Featured</option>
                <option value="bestselling">Bestsellers</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
              </select>
            </label>
          </div>
        </div>
        {filteredProducts.length ? (
          <div className="product-grid category-product-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                wishlist={wishlist}
                onToggleWishlist={onToggleWishlist}
                onQuickView={onQuickView}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        ) : (
          <div className="category-empty">
            <p>This edit is arriving soon.</p>
            <button type="button" onClick={() => setSearchParams({})}>Return to {page.label} <ArrowRight size={14} /></button>
          </div>
        )}
      </section>

      <section className="category-closing">
        <p className="eyebrow" data-reveal>NOIR / {page.label}</p>
        <h2 data-reveal>Made for the<br /><em>long view.</em></h2>
        <Link to="/" className="text-arrow-link dark-link" data-reveal>Return to the house <ArrowRight size={15} strokeWidth={1.25} /></Link>
      </section>
    </div>
  )
}
