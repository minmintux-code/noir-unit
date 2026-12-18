import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowDown,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  Instagram,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  UserRound,
  X,
  Youtube,
} from 'lucide-react'
import {
  categoryPages,
  editorialCollections as collections,
  getRelatedProducts,
  image,
  megaMenuItems,
  products,
} from './data/lifestyleCatalog'
import CategoryPage from './pages/CategoryPage'
import { formatPrice } from './utils/currency'

gsap.registerPlugin(ScrollTrigger)

const EASE_SILK = [0.22, 1, 0.36, 1]
const EASE_VEIL = [0.76, 0, 0.24, 1]

function LetterReveal({ text, className = '', hero = false }) {
  return (
    <span className={className} data-letter-reveal={hero ? 'hero' : 'scroll'} data-letter-hero={hero ? 'true' : undefined} aria-label={text}>
      {Array.from(text).map((character, index) => (
        <span className="letter" aria-hidden="true" key={`${character}-${index}`}>
          {character === ' ' ? '\u00a0' : character}
        </span>
      ))}
    </span>
  )
}

const colorPalettes = {
  black: ['#0b0b0b', '#101010', '#111111', '#171816', '#343434'],
  neutral: ['#d9d5ce', '#d5d0c6', '#8d8b85', '#b3b0a9', '#e4dfd5', '#a9a39a', '#f0eee8', '#c4c0b7'],
}

const colorLabels = {
  '#0b0b0b': 'Black',
  '#101010': 'Black',
  '#111111': 'Black',
  '#171816': 'Espresso',
  '#171b20': 'Ink',
  '#241b18': 'Chocolate',
  '#2b1d18': 'Chocolate',
  '#315eaf': 'Blue',
  '#343434': 'Charcoal',
  '#514638': 'Tobacco',
  '#5c614b': 'Olive',
  '#752333': 'Burgundy',
  '#8b806f': 'Stone',
  '#a9a39a': 'Stone',
  '#b3b0a9': 'Silver',
  '#c4c0b7': 'Bone',
  '#c7a46a': 'Champagne',
  '#c7cbd2': 'Silver',
  '#d5d0c6': 'Bone',
  '#d9d5ce': 'Bone',
  '#e4dfd5': 'Cream',
  '#e5d8c7': 'Cream',
  '#f0eee8': 'Ivory',
}

const getColorLabel = (color, index = 0) =>
  colorLabels[color?.toLowerCase()] || `Colour ${index + 1}`

function App() {
  const prefersReducedMotion = useReducedMotion()
  const location = useLocation()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(true)
  const [loadProgress, setLoadProgress] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [megaMenuOpen, setMegaMenuOpen] = useState(false)
  const [activeMenuKey, setActiveMenuKey] = useState(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [cartItems, setCartItems] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [catalogFilter, setCatalogFilter] = useState({ mode: 'all' })
  const [sizeFilter, setSizeFilter] = useState('all')
  const [colorFilter, setColorFilter] = useState('all')
  const [priceFilter, setPriceFilter] = useState('all')
  const [sortMode, setSortMode] = useState('featured')
  const [quickViewProduct, setQuickViewProduct] = useState(null)
  const [quickViewSize, setQuickViewSize] = useState('')
  const [quickViewColor, setQuickViewColor] = useState('')
  const [quickViewImage, setQuickViewImage] = useState(0)
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterState, setNewsletterState] = useState('idle')
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [checkoutComplete, setCheckoutComplete] = useState(false)
  const [checkoutTotal, setCheckoutTotal] = useState(0)
  const [checkoutForm, setCheckoutForm] = useState({
    email: '',
    firstName: '',
    lastName: '',
    address: '',
    city: '',
    postalCode: '',
    card: '',
    expiry: '',
    cvv: '',
  })
  const [searchQuery, setSearchQuery] = useState('')
  const searchInputRef = useRef(null)
  const megaCloseRef = useRef(null)
  const categorySlug = location.pathname.startsWith('/collections/')
    ? location.pathname.split('/')[2]
    : null
  const activeCategoryPage = categoryPages.find((page) => page.slug === categorySlug)
  const quickViewImages = quickViewProduct
    ? Array.from(new Set(Object.values(quickViewProduct.images).filter(Boolean)))
    : []
  const relatedProducts = quickViewProduct ? getRelatedProducts(quickViewProduct) : []

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)
  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  )
  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return products.slice(0, 3)
    return products.filter((product) =>
      `${product.name} ${product.category} ${product.department} ${product.collection}`
        .toLowerCase()
        .includes(query),
    )
  }, [searchQuery])

  const catalogProducts = useMemo(() => {
    const { mode, department, category, collection } = catalogFilter
    if (mode === 'wishlist') return products.filter((product) => wishlist.includes(product.id))
    if (mode === 'bestseller') return products.filter((product) => product.bestseller)
    if (mode === 'trending') return products.filter((product) => product.featured || product.bestseller)
    if (mode === 'sale') return products.filter((product) => product.originalPrice > product.price)
    return products.filter((product) => (
      (!department || product.department === department)
      && (!category || product.category === category)
      && (!collection || product.collection === collection)
    ))
  }, [catalogFilter, wishlist])

  const filteredProducts = useMemo(() => {
    const nextProducts = catalogProducts.filter((product) => {
      const matchesSize = sizeFilter === 'all' || product.sizes.includes(sizeFilter)
      const matchesColor = colorFilter === 'all'
        || product.colors.some((color) => colorPalettes[colorFilter]?.includes(color.toLowerCase()))
      const matchesPrice = priceFilter === 'all'
        || (priceFilter === 'under-2500' && product.price < 2500)
        || (priceFilter === '2500-5000' && product.price >= 2500 && product.price <= 5000)
        || (priceFilter === 'over-5000' && product.price > 5000)
      return matchesSize && matchesColor && matchesPrice
    })

    return [...nextProducts].sort((first, second) => {
      if (sortMode === 'price-low') return first.price - second.price
      if (sortMode === 'price-high') return second.price - first.price
      if (sortMode === 'bestselling') return Number(second.bestseller) - Number(first.bestseller)
      return Number(second.featured) - Number(first.featured)
    })
  }, [catalogProducts, colorFilter, priceFilter, sizeFilter, sortMode])

  const activeMenu = megaMenuItems.find((item) => item.key === activeMenuKey)
  const catalogFilterLabel = catalogFilter.mode === 'wishlist'
    ? 'Saved pieces'
    : catalogFilter.mode === 'all'
      ? 'All units'
      : catalogFilter.department || catalogFilter.category || catalogFilter.collection || catalogFilter.mode

  const closePanels = useCallback(() => {
    setMenuOpen(false)
    setSearchOpen(false)
    setMegaMenuOpen(false)
    setActiveMenuKey(null)
    if (megaCloseRef.current) window.clearTimeout(megaCloseRef.current)
  }, [])

  const clearMegaClose = () => {
    if (megaCloseRef.current) window.clearTimeout(megaCloseRef.current)
  }

  const scheduleMegaClose = () => {
    clearMegaClose()
    megaCloseRef.current = window.setTimeout(() => {
      setMegaMenuOpen(false)
      setActiveMenuKey(null)
    }, 160)
  }

  const openMegaMenu = (key) => {
    clearMegaClose()
    setActiveMenuKey(key)
    setMegaMenuOpen(true)
  }

  const navigateToCollection = (path) => {
    closePanels()
    navigate(path)
  }

  const selectCatalog = (filter = {}) => {
    closePanels()
    if (location.pathname !== '/') navigate('/')
    setCatalogFilter(filter.mode ? filter : { ...filter, mode: 'category' })
    setSizeFilter('all')
    setColorFilter('all')
    setPriceFilter('all')
    setSortMode('featured')
    window.setTimeout(() => {
      document.querySelector('#new-arrivals')?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      })
    }, 150)
  }

  useEffect(() => {
    if (quickViewProduct) {
      setQuickViewSize(quickViewProduct.sizes[0])
      setQuickViewColor(quickViewProduct.colors[0])
      setQuickViewImage(0)
    }
  }, [quickViewProduct])

  useEffect(() => () => {
    if (megaCloseRef.current) window.clearTimeout(megaCloseRef.current)
  }, [])

  useEffect(() => {
    let progress = 0
    const interval = window.setInterval(() => {
      progress += Math.floor(Math.random() * 14) + 8
      if (progress >= 100) {
        progress = 100
        window.clearInterval(interval)
        window.setTimeout(() => setIsLoading(false), prefersReducedMotion ? 100 : 420)
      }
      setLoadProgress(progress)
    }, prefersReducedMotion ? 24 : 90)

    return () => window.clearInterval(interval)
  }, [prefersReducedMotion])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 36)
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (location.hash) return
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [location.pathname, location.hash])

  useEffect(() => {
    document.body.classList.toggle(
      'is-locked',
      menuOpen || searchOpen || cartOpen || quickViewProduct || checkoutOpen,
    )
    return () => document.body.classList.remove('is-locked')
  }, [menuOpen, searchOpen, cartOpen, quickViewProduct, checkoutOpen])

  useEffect(() => {
    if (!searchOpen) return undefined
    const timeout = window.setTimeout(() => searchInputRef.current?.focus(), 120)
    return () => window.clearTimeout(timeout)
  }, [searchOpen])

  useEffect(() => {
    if (prefersReducedMotion) return undefined

    const lenis = new Lenis({
      duration: 1.25,
      wheelMultiplier: 0.9,
      smoothWheel: true,
      syncTouch: false,
    })
    let frameId
    const raf = (time) => {
      lenis.raf(time)
      frameId = window.requestAnimationFrame(raf)
    }
    frameId = window.requestAnimationFrame(raf)

    return () => {
      window.cancelAnimationFrame(frameId)
      lenis.destroy()
    }
  }, [prefersReducedMotion])

  useEffect(() => {
    if (isLoading) return undefined

    const context = gsap.context(() => {
      const revealItems = gsap.utils.toArray('[data-reveal]')
      revealItems.forEach((item) => {
        gsap.fromTo(
          item,
          { opacity: 0, y: prefersReducedMotion ? 0 : 34 },
          {
            opacity: 1,
            y: 0,
            duration: prefersReducedMotion ? 0 : 1.4,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: item,
              start: 'top 88%',
              once: true,
            },
          },
        )
      })

      const letterGroups = gsap.utils.toArray('[data-letter-reveal]')
      letterGroups.forEach((group) => {
        const letters = group.querySelectorAll('.letter')
        if (prefersReducedMotion) {
          gsap.set(letters, { opacity: 1, yPercent: 0, filter: 'blur(0px)' })
          return
        }

        if (group.hasAttribute('data-letter-hero')) {
          gsap.fromTo(
            letters,
            { opacity: 0, yPercent: 112, filter: 'blur(12px)' },
            {
              opacity: 1,
              yPercent: 0,
              filter: 'blur(0px)',
              duration: 1.12,
              ease: 'expo.out',
              stagger: 0.04,
              delay: 0.16,
            },
          )
          return
        }

        const letterTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: group,
            start: 'top 86%',
            end: 'bottom 32%',
            scrub: 1.1,
          },
        })
        letterTimeline
          .fromTo(
            letters,
            { opacity: 0, yPercent: 92, filter: 'blur(7px)' },
            {
              opacity: 1,
              yPercent: 0,
              filter: 'blur(0px)',
              ease: 'power3.out',
              stagger: 0.03,
              duration: 0.9,
            },
          )
          .to(
            letters,
            {
              opacity: 0.7,
              yPercent: -8,
              filter: 'blur(3px)',
              ease: 'power2.inOut',
              stagger: 0.018,
              duration: 0.55,
            },
            '+=0.28',
          )
      })

      if (!prefersReducedMotion) {
        gsap.fromTo(
          '.hero-image',
          { scale: 1.14 },
          {
            scale: 1.04,
            duration: 2.8,
            ease: 'expo.out',
            force3D: true,
          },
        )
        gsap.fromTo(
          ['.hero-kicker', '.hero-pretitle', '.hero-aside', '.hero-bottom', '.hero-scroll'],
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 1.15,
            ease: 'expo.out',
            stagger: 0.08,
            delay: 0.45,
          },
        )
        gsap.to('.hero-image', {
          yPercent: 11,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
          },
        })
        gsap.to('.hero-title-line', {
          yPercent: -20,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        })
      }

      gsap.to('.scroll-progress-bar', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          start: 'top top',
          end: 'max',
          scrub: 0.3,
        },
      })
    })

    return () => context.revert()
  }, [isLoading, location.pathname, prefersReducedMotion])

  const handleAnchor = (event, href) => {
    if (!href.startsWith('#')) return
    event.preventDefault()
    closePanels()
    const scrollToTarget = () => document.querySelector(href)?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    })

    if (document.querySelector(href)) {
      scrollToTarget()
      return
    }

    navigate('/')
    window.setTimeout(scrollToTarget, 180)
  }

  const addToCart = (
    product,
    size = product.sizes?.[0] || 'OS',
    color = product.colors?.[0] || '',
  ) => {
    setCartItems((current) => {
      const existing = current.find(
        (item) => item.id === product.id && item.size === size && item.color === color,
      )
      if (existing) {
        return current.map((item) =>
          item.id === product.id && item.size === size && item.color === color
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      }
      return [...current, { ...product, size, color, quantity: 1 }]
    })
    setCartOpen(true)
  }

  const updateQuantity = (id, size, color, amount) => {
    setCartItems((current) =>
      current
        .map((item) =>
          item.id === id && item.size === size && item.color === color
            ? { ...item, quantity: Math.max(0, item.quantity + amount) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  const toggleWishlist = (id) => {
    setWishlist((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    )
  }

  const handleNewsletter = (event) => {
    event.preventDefault()
    if (!newsletterEmail.trim()) return
    setNewsletterState('success')
    setNewsletterEmail('')
  }

  const openCheckout = () => {
    if (!cartItems.length) return
    setCheckoutTotal(subtotal)
    setCheckoutComplete(false)
    setCartOpen(false)
    setCheckoutOpen(true)
  }

  const updateCheckoutField = (field, value) => {
    setCheckoutForm((current) => ({ ...current, [field]: value }))
  }

  const handleCheckoutSubmit = (event) => {
    event.preventDefault()
    setCheckoutTotal(subtotal)
    setCartItems([])
    setCheckoutComplete(true)
  }

  return (
    <MotionConfig reducedMotion="user">
    <div className="app">
      <AnimatePresence>
        {isLoading && (
          <motion.div
            className="preloader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.012 }}
            transition={{ duration: 0.95, ease: EASE_VEIL }}
          >
            <div className="preloader-top">
              <span>NU / 001</span>
              <span>Studio release — 2026</span>
            </div>
            <div className="preloader-center">
              <motion.div
                className="preloader-mark"
                initial={{ opacity: 0, y: 26, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 1.2, ease: EASE_SILK, delay: 0.08 }}
              >
                NOIR UNIT
              </motion.div>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: EASE_SILK, delay: 0.36 }}
              >
                Beyond the ordinary.
              </motion.p>
            </div>
            <div className="preloader-bottom">
              <div className="preloader-line">
                <motion.span
                  animate={{ scaleX: loadProgress / 100 }}
                  transition={{ duration: 0.2, ease: 'linear' }}
                />
              </div>
              <span>{String(loadProgress).padStart(2, '0')}%</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="scroll-progress">
        <span className="scroll-progress-bar" />
      </div>

      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <button
          className="header-menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => {
            setMenuOpen((current) => !current)
            setSearchOpen(false)
            setMegaMenuOpen(false)
          }}
        >
          {menuOpen ? <X size={17} strokeWidth={1.6} /> : <Menu size={17} strokeWidth={1.6} />}
          <span>Menu</span>
        </button>

        <a className="brand-lockup" href="#top" onClick={(event) => handleAnchor(event, '#top')}>
          <span>NOIR</span>
          <small>UNIT</small>
        </a>

        <nav
          className="desktop-nav"
          aria-label="Main navigation"
          onMouseEnter={clearMegaClose}
          onMouseLeave={scheduleMegaClose}
        >
          {megaMenuItems.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-expanded={activeMenuKey === item.key && megaMenuOpen}
              onMouseEnter={() => openMegaMenu(item.key)}
              onFocus={() => openMegaMenu(item.key)}
              onClick={() => openMegaMenu(item.key)}
            >
              {item.label}
              <ChevronDown size={11} strokeWidth={1.35} />
            </button>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="header-action header-icon"
            aria-label="Open search"
            title="Search"
            onClick={() => {
              setSearchOpen(true)
              setMenuOpen(false)
              setMegaMenuOpen(false)
            }}
          >
            <Search size={16} strokeWidth={1.5} />
          </button>
          <a
            className="header-action header-icon"
            href="#newsletter"
            aria-label="Account"
            title="Account"
            onClick={(event) => handleAnchor(event, '#newsletter')}
          >
            <UserRound size={16} strokeWidth={1.35} />
          </a>
          <button
            type="button"
            className="header-action header-icon wishlist-action"
            aria-label={`Wishlist, ${wishlist.length} saved pieces`}
            title="Wishlist"
            onClick={() => selectCatalog({ mode: 'wishlist' })}
          >
            <Heart size={16} strokeWidth={1.35} fill={wishlist.length ? 'currentColor' : 'none'} />
            {wishlist.length > 0 && <b>{String(wishlist.length).padStart(2, '0')}</b>}
          </button>
          <button
            type="button"
            className="header-action header-icon bag-action"
            aria-label={`Shopping bag, ${cartCount} items`}
            title="Shopping bag"
            onClick={() => setCartOpen(true)}
          >
            <ShoppingBag size={16} strokeWidth={1.5} />
            <b>{String(cartCount).padStart(2, '0')}</b>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {megaMenuOpen && activeMenu && !menuOpen && (
          <motion.div
            className="mega-menu"
            initial={{ opacity: 0, y: -16, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ opacity: 0, y: -10, clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.42, ease: EASE_VEIL } }}
            transition={{ duration: 0.62, ease: EASE_SILK }}
            onMouseEnter={clearMegaClose}
            onMouseLeave={scheduleMegaClose}
          >
            <div className="mega-menu-inner">
              <div className="mega-menu-topline">
                <span className="eyebrow ink-eyebrow">Shop / {activeMenu.label}</span>
                <span>Move through the unit</span>
              </div>
              <div className="mega-menu-grid">
                <div className="mega-menu-groups">
                  {activeMenu.groups.map((group) => (
                    <div className="mega-menu-group" key={group.title}>
                      <p>{group.title}</p>
                      {group.links.map((link) => (
                        <a
                          key={link.label}
                          href={link.path || '#new-arrivals'}
                          onClick={(event) => {
                            event.preventDefault()
                            if (link.path) navigateToCollection(link.path)
                            else selectCatalog(link.filter)
                          }}
                        >
                          <span>{link.label}</span>
                          <ArrowRight size={13} strokeWidth={1.25} />
                        </a>
                      ))}
                    </div>
                  ))}
                </div>
                <a
                  className="mega-menu-feature"
                  href={activeMenu.path || '#new-arrivals'}
                  onClick={(event) => {
                    event.preventDefault()
                    if (activeMenu.path) navigateToCollection(activeMenu.path)
                    else selectCatalog(activeMenu.filter)
                  }}
                >
                  <img src={activeMenu.image} alt={`${activeMenu.label} editorial`} loading="lazy" />
                  <span>{activeMenu.feature}</span>
                  <strong>Enter the edit <ArrowRight size={14} strokeWidth={1.25} /></strong>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="mobile-menu"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.5, ease: EASE_VEIL } }}
            transition={{ duration: 0.85, ease: EASE_VEIL }}
          >
            <div className="mobile-menu-inner">
              <p className="eyebrow">Navigate / 00</p>
              <nav>
                {megaMenuItems.map((item, index) => (
                  <motion.a
                    key={item.key}
                    href={item.path || '#new-arrivals'}
                    onClick={(event) => {
                      event.preventDefault()
                      if (item.path) navigateToCollection(item.path)
                      else selectCatalog(item.filter)
                    }}
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, ease: EASE_SILK, delay: 0.2 + index * 0.07 }}
                  >
                    <span>0{index + 1}</span>
                    {item.label}
                    <small>View edit</small>
                  </motion.a>
                ))}
              </nav>
              <div className="mobile-menu-foot">
                <span>London / Milan</span>
                <span>Est. 2026</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main id="top">
        {activeCategoryPage ? (
          <CategoryPage
            page={activeCategoryPage}
            products={products}
            wishlist={wishlist}
            onToggleWishlist={toggleWishlist}
            onQuickView={setQuickViewProduct}
            onAddToCart={addToCart}
          />
        ) : (
          <>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-media">
            <img
              className="hero-image"
              src={image('photo-1529139574466-a303027c1d8b', 2400, 88)}
              alt="Model wearing an oversized black streetwear silhouette in a studio"
            />
            <div className="hero-scrim" />
          </div>
          <div className="hero-grid">
            <div className="hero-kicker">
              <span className="eyebrow">Collection / 01</span>
              <span className="hero-kicker-line" />
              <span>AW / 26</span>
            </div>
            <div className="hero-title-wrap">
              <p className="hero-pretitle">A new uniform for the in-between.</p>
              <h1 id="hero-title" aria-label="Beyond the ordinary">
                <span className="hero-title-line"><LetterReveal text="Beyond" hero /></span>
                <span className="hero-title-line hero-title-indent"><LetterReveal text="the" hero /></span>
                <span className="hero-title-line"><LetterReveal text="ordinary." hero /></span>
              </h1>
            </div>
            <div className="hero-aside">
              <p>NOIR UNIT is a study in restraint — considered pieces for the city after dark.</p>
              <a className="circle-link" href="#new-arrivals" onClick={(event) => handleAnchor(event, '#new-arrivals')}>
                <span>Explore<br />the drop</span>
                <ArrowDown size={17} strokeWidth={1.2} />
              </a>
            </div>
            <div className="hero-bottom">
              <div className="hero-bottom-meta">
                <span>001 — 004</span>
                <span>New season / live now</span>
              </div>
              <a className="text-arrow-link light-link" href="#collections" onClick={(event) => handleAnchor(event, '#collections')}>
                <span>Shop the collection</span>
                <ArrowRight size={15} strokeWidth={1.35} />
              </a>
            </div>
          </div>
          <span className="hero-side-label">Beyond the ordinary — 2026</span>
          <a className="hero-scroll" href="#manifesto" onClick={(event) => handleAnchor(event, '#manifesto')}>
            <span>Scroll to explore</span>
            <ArrowDown size={15} strokeWidth={1.3} />
          </a>
        </section>

        <div className="marquee-band" aria-hidden="true">
          <div className="marquee-track">
            <span>NOIR UNIT</span><i>✦</i><span>BEYOND THE ORDINARY</span><i>✦</i>
            <span>NOIR UNIT</span><i>✦</i><span>BEYOND THE ORDINARY</span><i>✦</i>
          </div>
        </div>

        <section className="manifesto section-pad" id="manifesto">
          <div className="section-index" data-reveal>(01)</div>
          <div className="manifesto-content">
            <p className="eyebrow ink-eyebrow" data-reveal>Manifesto / A point of view</p>
            <h2 data-reveal>
              <LetterReveal text="Quietly" />
              <em><LetterReveal text="uncompromising." /></em>
            </h2>
            <div className="manifesto-bottom" data-reveal>
              <p>We create the pieces that stay when everything else is noise. Dense textures. Precise proportion. A uniform for people moving on their own frequency.</p>
              <span className="manifesto-stamp">N° / 001<br />Est. 2026</span>
            </div>
          </div>
        </section>

        <section className="collections-section" id="collections">
          <div className="section-heading section-pad">
            <div>
              <p className="eyebrow" data-reveal>Explore the units / 02</p>
              <h2 data-reveal>Built in <em>chapters.</em></h2>
            </div>
            <p className="section-heading-note" data-reveal>Five expressions of the same idea.<br />Drag to move through the units.</p>
          </div>
          <div className="collection-rail">
            {collections.map((collection) => (
              <article className="collection-card" key={collection.index} data-reveal>
                <div className="collection-card-media">
                  <img src={collection.image} alt={`${collection.title.replace('\n', ' ')} collection`} loading="lazy" />
                  <div className="collection-card-overlay" />
                  <span className="collection-number">/ {collection.index}</span>
                  <a className="collection-card-arrow" href="#new-arrivals" onClick={(event) => {
                    event.preventDefault()
                    selectCatalog(collection.filter)
                  }} aria-label={`Shop ${collection.title.replace('\n', ' ')}`}>
                    <ArrowRight size={18} strokeWidth={1.25} />
                  </a>
                </div>
                <div className="collection-card-info">
                  <h3>{collection.title.split('\n').map((line) => <span key={line}>{line}</span>)}</h3>
                  <p>{collection.descriptor}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="rail-hint section-pad">
            <span><ChevronLeft size={15} /> Drag to explore <ChevronRight size={15} /></span>
            <span>{String(collections.length).padStart(2, '0')} / {String(collections.length).padStart(2, '0')}</span>
          </div>
        </section>

        <section className="category-showcase section-pad" id="the-house">
          <div className="section-heading category-showcase-heading">
            <div>
              <p className="eyebrow ink-eyebrow" data-reveal>The house / 03</p>
              <h2 data-reveal>Four worlds.<br /><em>One language.</em></h2>
            </div>
            <p className="section-heading-note" data-reveal>Clothing, objects and atmosphere<br />for the whole day.</p>
          </div>
          <div className="category-showcase-grid">
            {categoryPages.map((page, index) => (
              <a
                key={page.slug}
                className="category-showcase-card"
                href={`/collections/${page.slug}`}
                style={{ '--category-accent': page.accent }}
                onClick={(event) => {
                  event.preventDefault()
                  navigateToCollection(`/collections/${page.slug}`)
                }}
                data-reveal
              >
                <img src={page.image} alt={`${page.label} NOIR campaign`} loading="lazy" />
                <div className="category-showcase-shade" />
                <span className="category-showcase-index">0{index + 1}</span>
                <div className="category-showcase-card-copy">
                  <p>{page.eyebrow}</p>
                  <h3>{page.label}</h3>
                  <span>Enter the edit <ArrowRight size={14} strokeWidth={1.2} /></span>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section className="product-section section-pad" id="new-arrivals">
          <div className="section-heading products-heading">
            <div>
              <p className="eyebrow ink-eyebrow" data-reveal>New arrivals / 04 — {catalogFilterLabel}</p>
              <h2 data-reveal>The latest<br /><em>unit studies.</em></h2>
            </div>
            <button className="text-arrow-link dark-link catalog-reset" type="button" onClick={() => selectCatalog({ mode: 'all' })}>
              <span>View all pieces</span>
              <ArrowRight size={15} strokeWidth={1.35} />
            </button>
          </div>
          <div className="catalog-toolbar" data-reveal>
            <div className="catalog-toolbar-count">
              <SlidersHorizontal size={14} strokeWidth={1.25} />
              <span>{filteredProducts.length} units</span>
            </div>
            <div className="catalog-controls">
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
                  <option value="UK 10">UK 10</option>
                </select>
              </label>
              <label>
                <span>Colour</span>
                <select value={colorFilter} onChange={(event) => setColorFilter(event.target.value)}>
                  <option value="all">All colours</option>
                  <option value="black">Black / charcoal</option>
                  <option value="neutral">Bone / silver</option>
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
          <div className="product-grid">
            {filteredProducts.length ? filteredProducts.map((product) => (
              <article className="product-card" key={product.id} data-reveal>
                <div className="product-image-wrap">
                  <img className="product-image product-image-primary" src={product.image} alt={product.name} loading="lazy" />
                  <img className="product-image product-image-secondary" src={product.alternate} alt="" loading="lazy" />
                  <span className="product-tag">{product.tag}</span>
                  <button
                    type="button"
                    className={`wishlist-button ${wishlist.includes(product.id) ? 'is-active' : ''}`}
                    aria-label={`${wishlist.includes(product.id) ? 'Remove' : 'Add'} ${product.name} ${wishlist.includes(product.id) ? 'from' : 'to'} wishlist`}
                    aria-pressed={wishlist.includes(product.id)}
                    onClick={() => toggleWishlist(product.id)}
                  >
                    <Heart size={16} strokeWidth={1.35} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'} />
                  </button>
                  <div className="product-actions">
                    <button type="button" className="quick-view" onClick={() => setQuickViewProduct(product)}>
                      Quick view <Eye size={13} strokeWidth={1.25} />
                    </button>
                    <button type="button" className="quick-add" onClick={() => addToCart(product)}>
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
                  <div className="swatches" aria-label="Available colors">
                    {product.colors.map((color) => <span key={color} style={{ backgroundColor: color }} />)}
                  </div>
                  <span>{product.sizes.join(' · ')}</span>
                </div>
              </article>
            )) : (
              <div className="catalog-empty" data-reveal>
                <Heart size={23} strokeWidth={1.2} />
                <h3>{catalogFilter.mode === 'wishlist' ? 'Your saved edit is empty.' : 'This edit is arriving soon.'}</h3>
                <p>Explore the complete NOIR UNIT catalogue for the next piece.</p>
                <button type="button" onClick={() => selectCatalog({ mode: 'all' })}>View all pieces <ArrowRight size={14} /></button>
              </div>
            )}
          </div>
        </section>

        <section className="story-section">
          <div className="story-image-wrap" data-reveal>
            <img src={image('photo-1543076447-215ad9ba6923', 1800, 86)} alt="Monochrome editorial portrait from the NOIR UNIT campaign" loading="lazy" />
            <span className="image-caption">Frame 04 / Archive study</span>
          </div>
          <div className="story-copy section-pad">
            <p className="eyebrow" data-reveal>About the unit / 05</p>
            <h2 data-reveal><LetterReveal text="Built" /><br /><em><LetterReveal text="different." /></em></h2>
            <p className="story-body" data-reveal>There is a clarity in less. NOIR UNIT treats clothing as architecture — balancing hard-wearing materials with a sense of ease, so every silhouette can carry its own atmosphere.</p>
            <a className="text-arrow-link light-link" href="#newsletter" onClick={(event) => handleAnchor(event, '#newsletter')}>
              <span>Get to know NOIR</span>
              <ArrowRight size={15} strokeWidth={1.35} />
            </a>
          </div>
        </section>

        <section className="campaign-section" id="campaign">
          <img src={image('photo-1515886657613-9f3515b0c78f', 2400, 88)} alt="NOIR UNIT campaign model in a dark city setting" loading="lazy" />
          <div className="campaign-overlay" />
          <div className="campaign-content section-pad">
            <p className="eyebrow" data-reveal>Campaign / Chapter 01</p>
            <h2 data-reveal><LetterReveal text="Keep" /><br /><em><LetterReveal text="moving." /></em></h2>
            <div className="campaign-bottom" data-reveal>
              <p>Captured between the last train and first light.<br />The long night edit, now in session.</p>
              <a className="round-button" href="#new-arrivals" onClick={(event) => handleAnchor(event, '#new-arrivals')}>
                <span>Shop<br />the look</span>
                <ArrowRight size={17} strokeWidth={1.2} />
              </a>
            </div>
          </div>
        </section>

        <section className="newsletter section-pad" id="newsletter">
          <div className="newsletter-top">
            <p className="eyebrow ink-eyebrow" data-reveal>Stay close / 06</p>
            <span data-reveal>N° / 001 — 2026</span>
          </div>
          <div className="newsletter-layout">
            <h2 data-reveal><LetterReveal text="Never" /><br /><em><LetterReveal text="ordinary." /></em></h2>
            <div className="newsletter-form-wrap" data-reveal>
              <p>First access to new units, limited releases and the ideas behind them. No noise.</p>
              <form onSubmit={handleNewsletter}>
                <label className="sr-only" htmlFor="newsletter-email">Email address</label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={newsletterEmail}
                  onChange={(event) => {
                    setNewsletterEmail(event.target.value)
                    setNewsletterState('idle')
                  }}
                  placeholder="Email address"
                  required
                />
                <button type="submit" aria-label="Subscribe to newsletter">
                  <ArrowRight size={17} strokeWidth={1.3} />
                </button>
              </form>
              <p className="newsletter-status" role="status">
                {newsletterState === 'success' ? 'You are on the list. Welcome to the unit.' : 'By subscribing, you agree to our terms.'}
              </p>
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      <footer className="site-footer section-pad">
        <div className="footer-top">
          <a className="footer-brand" href="#top" onClick={(event) => handleAnchor(event, '#top')}>NOIR<br /><span>UNIT</span></a>
          <div className="footer-tagline">Beyond<br />the ordinary.</div>
          <p className="footer-location">London / Milan<br />Worldwide shipping</p>
        </div>
        <div className="footer-links">
          <div>
            <p className="footer-label">Shop</p>
            <a href="#new-arrivals" onClick={(event) => handleAnchor(event, '#new-arrivals')}>New arrivals</a>
            <a href="/collections/clothing" onClick={(event) => { event.preventDefault(); navigateToCollection('/collections/clothing') }}>Clothing</a>
            <a href="/collections/footwear" onClick={(event) => { event.preventDefault(); navigateToCollection('/collections/footwear') }}>Footwear</a>
            <a href="/collections/accessories" onClick={(event) => { event.preventDefault(); navigateToCollection('/collections/accessories') }}>Accessories</a>
            <a href="/collections/lifestyle" onClick={(event) => { event.preventDefault(); navigateToCollection('/collections/lifestyle') }}>Lifestyle</a>
          </div>
          <div>
            <p className="footer-label">Support</p>
            <a href="#newsletter" onClick={(event) => handleAnchor(event, '#newsletter')}>Shipping & returns</a>
            <a href="#newsletter" onClick={(event) => handleAnchor(event, '#newsletter')}>Size guide</a>
            <a href="#newsletter" onClick={(event) => handleAnchor(event, '#newsletter')}>Contact</a>
            <a href="#newsletter" onClick={(event) => handleAnchor(event, '#newsletter')}>FAQ</a>
          </div>
          <div>
            <p className="footer-label">Follow</p>
            <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram <Instagram size={12} /></a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer">YouTube <Youtube size={12} /></a>
            <a href="#top" onClick={(event) => handleAnchor(event, '#top')}>Journal</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© NOIR UNIT / 2026</span>
          <span>Designed beyond the ordinary.</span>
          <a href="#top" onClick={(event) => handleAnchor(event, '#top')}>Back to top <ArrowDown size={13} /></a>
        </div>
      </footer>

      <AnimatePresence>
        {quickViewProduct && (
          <motion.div
            className="quick-view-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.35, ease: EASE_VEIL, delay: 0.08 } }}
            transition={{ duration: 0.5, ease: EASE_SILK }}
          >
            <button className="quick-view-backdrop" type="button" aria-label="Close quick view" onClick={() => setQuickViewProduct(null)} />
            <motion.section
              className="quick-view-modal"
              role="dialog"
              aria-modal="true"
              aria-label={`Quick view ${quickViewProduct.name}`}
              initial={{ y: 46, opacity: 0, scale: 0.975 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 24, opacity: 0, scale: 0.982, transition: { duration: 0.34, ease: EASE_VEIL } }}
              transition={{ duration: 0.8, ease: EASE_SILK }}
            >
              <button className="quick-view-close" type="button" aria-label="Close quick view" onClick={() => setQuickViewProduct(null)}>
                <X size={18} strokeWidth={1.25} />
              </button>
              <div className="quick-view-media">
                <button
                  type="button"
                  className="quick-view-image-button"
                  aria-label={`View image ${quickViewImage + 1} of ${quickViewImages.length}`}
                  onClick={() => setQuickViewImage((current) => (current + 1) % quickViewImages.length)}
                >
                  <img key={quickViewImages[quickViewImage]} src={quickViewImages[quickViewImage]} alt={quickViewProduct.name} />
                </button>
                <button
                  type="button"
                  className="quick-view-image-button"
                  aria-label={`View image ${(quickViewImage + 1) % quickViewImages.length + 1} of ${quickViewImages.length}`}
                  onClick={() => setQuickViewImage((current) => (current + 1) % quickViewImages.length)}
                >
                  <img src={quickViewImages[(quickViewImage + 1) % quickViewImages.length]} alt="" />
                </button>
                <div className="quick-view-thumbnails" aria-label="Product image gallery">
                  {quickViewImages.map((source, index) => (
                    <button
                      type="button"
                      className={quickViewImage === index ? 'is-selected' : ''}
                      key={`${source}-${index}`}
                      aria-label={`Select product image ${index + 1}`}
                      aria-pressed={quickViewImage === index}
                      onClick={() => setQuickViewImage(index)}
                    >
                      <img src={source} alt="" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="quick-view-copy">
                <p className="eyebrow ink-eyebrow">{quickViewProduct.department} / {quickViewProduct.collection}</p>
                <h2>{quickViewProduct.name}</h2>
                <div className="quick-view-price">
                  <strong>{formatPrice(quickViewProduct.price)}</strong>
                  {quickViewProduct.originalPrice > quickViewProduct.price && <del>{formatPrice(quickViewProduct.originalPrice)}</del>}
                </div>
                <p className="quick-view-description">{quickViewProduct.description}</p>
                <div className="quick-view-stock"><span className="stock-dot" /> {quickViewProduct.stock} units available</div>
                <div className="quick-view-option">
                  <div>
                    <span>Colour</span>
                    <small>{getColorLabel(quickViewColor)}</small>
                  </div>
                  <div className="quick-view-swatches">
                    {quickViewProduct.colors.map((color, index) => (
                      <button
                        type="button"
                        key={color}
                        className={quickViewColor === color ? 'is-selected' : ''}
                        style={{ '--swatch-color': color }}
                        aria-label={`Select ${getColorLabel(color, index)}`}
                        aria-pressed={quickViewColor === color}
                        onClick={() => setQuickViewColor(color)}
                      />
                    ))}
                  </div>
                </div>
                <div className="quick-view-option">
                  <div><span>Size</span><small>{quickViewSize || 'Select a size'}</small></div>
                  <div className="quick-view-sizes">
                    {quickViewProduct.sizes.map((size) => (
                      <button key={size} type="button" className={quickViewSize === size ? 'is-selected' : ''} onClick={() => setQuickViewSize(size)}>
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  className="quick-view-add"
                  onClick={() => {
                    addToCart(
                      quickViewProduct,
                      quickViewSize || quickViewProduct.sizes[0],
                      quickViewColor || quickViewProduct.colors[0],
                    )
                    setQuickViewProduct(null)
                  }}
                >
                  <span>Add to bag — {formatPrice(quickViewProduct.price)}</span>
                  <ArrowRight size={16} strokeWidth={1.25} />
                </button>
                <p className="quick-view-footnote">Free shipping over {formatPrice(12000)} · Easy returns within 14 days.</p>
                {relatedProducts.length > 0 && (
                  <div className="quick-view-related">
                    <p className="eyebrow ink-eyebrow">Complete the edit</p>
                    <div className="related-product-list">
                      {relatedProducts.map((product) => (
                        <button
                          type="button"
                          className="related-product"
                          key={product.id}
                          onClick={() => setQuickViewProduct(product)}
                        >
                          <img src={product.image} alt="" />
                          <span>
                            <b>{product.name}</b>
                            <small>{formatPrice(product.price)}</small>
                          </span>
                          <ArrowRight size={13} strokeWidth={1.25} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {searchOpen && (
          <motion.div
            className="search-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.35, ease: EASE_VEIL } }}
            transition={{ duration: 0.5, ease: EASE_SILK }}
          >
            <motion.div
              className="search-panel"
              initial={{ opacity: 0, y: -24, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, transition: { duration: 0.3, ease: EASE_VEIL } }}
              transition={{ duration: 0.72, ease: EASE_SILK, delay: 0.04 }}
            >
              <div className="search-panel-top">
                <span className="eyebrow ink-eyebrow">Search / 00</span>
                <button type="button" aria-label="Close search" onClick={() => setSearchOpen(false)}><X size={19} strokeWidth={1.25} /></button>
              </div>
              <div className="search-input-wrap">
                <Search size={21} strokeWidth={1.25} />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search the unit"
                />
                <span>{searchResults.length} results</span>
              </div>
              <div className="search-results">
                {searchResults.length ? searchResults.map((product) => (
                  <button type="button" className="search-result" key={product.id} onClick={() => { setSearchOpen(false); addToCart(product) }}>
                    <img src={product.image} alt="" />
                    <span><b>{product.name}</b><small>{product.category}</small></span>
                    <strong>{formatPrice(product.price)}</strong>
                    <Plus size={16} strokeWidth={1.2} />
                  </button>
                )) : <p className="empty-search">No units found. Try another search.</p>}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cartOpen && (
          <motion.div
            className="cart-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45, ease: EASE_VEIL, delay: 0.1 } }}
            transition={{ duration: 0.55, ease: EASE_SILK }}
          >
            <button className="drawer-backdrop" type="button" aria-label="Close bag" onClick={() => setCartOpen(false)} />
            <motion.aside
              className="cart-drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%', transition: { duration: 0.56, ease: EASE_VEIL } }}
              transition={{ duration: 0.82, ease: EASE_SILK }}
              aria-label="Shopping bag"
            >
              <div className="drawer-header">
                <div><p className="eyebrow ink-eyebrow">Your selection</p><h2>Bag <span>({String(cartCount).padStart(2, '0')})</span></h2></div>
                <button type="button" aria-label="Close bag" onClick={() => setCartOpen(false)}><X size={19} strokeWidth={1.25} /></button>
              </div>
              <div className="drawer-body">
                {cartItems.length ? cartItems.map((item) => (
                  <div className="cart-item" key={`${item.id}-${item.size}-${item.color}`}>
                    <img src={item.image} alt="" />
                    <div className="cart-item-info">
                      <div>
                        <h3>{item.name}</h3>
                        <span>{item.category} · {item.size} · {getColorLabel(item.color)}</span>
                      </div>
                      <strong>{formatPrice(item.price * item.quantity)}</strong>
                      <div className="cart-item-bottom">
                        <div className="quantity">
                          <button type="button" aria-label={`Decrease ${item.name} quantity`} onClick={() => updateQuantity(item.id, item.size, item.color, -1)}><Minus size={12} /></button>
                          <span>{item.quantity}</span>
                          <button type="button" aria-label={`Increase ${item.name} quantity`} onClick={() => updateQuantity(item.id, item.size, item.color, 1)}><Plus size={12} /></button>
                        </div>
                        <button type="button" className="remove-item" onClick={() => updateQuantity(item.id, item.size, item.color, -item.quantity)}>Remove</button>
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="empty-bag">
                    <ShoppingBag size={29} strokeWidth={1} />
                    <p>Your bag is empty.</p>
                    <button type="button" onClick={() => { setCartOpen(false); document.querySelector('#new-arrivals')?.scrollIntoView({ behavior: 'smooth' }) }}>Explore new arrivals</button>
                  </div>
                )}
              </div>
              <div className="drawer-footer">
                <div className="subtotal-row"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
                <p>Shipping calculated at checkout. Complimentary on orders over {formatPrice(12000)}.</p>
                <button
                  type="button"
                  className="checkout-button"
                  disabled={!cartItems.length}
                  onClick={openCheckout}
                >
                  <span>Proceed to checkout</span><ArrowRight size={16} strokeWidth={1.25} />
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {checkoutOpen && (
          <motion.div
            className="checkout-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.36, ease: EASE_VEIL, delay: 0.08 } }}
            transition={{ duration: 0.5, ease: EASE_SILK }}
          >
            <button className="drawer-backdrop" type="button" aria-label="Close checkout" onClick={() => setCheckoutOpen(false)} />
            <motion.section
              className="checkout-modal"
              role="dialog"
              aria-modal="true"
              aria-label="NOIR checkout"
              initial={{ y: 46, opacity: 0, scale: 0.978 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 24, opacity: 0, scale: 0.984, transition: { duration: 0.34, ease: EASE_VEIL } }}
              transition={{ duration: 0.8, ease: EASE_SILK }}
            >
              <div className="checkout-header">
                <div>
                  <p className="eyebrow ink-eyebrow">The final measure</p>
                  <h2>{checkoutComplete ? 'Order received.' : 'Checkout.'}</h2>
                </div>
                <button type="button" aria-label="Close checkout" onClick={() => setCheckoutOpen(false)}>
                  <X size={19} strokeWidth={1.25} />
                </button>
              </div>
              {checkoutComplete ? (
                <div className="checkout-success">
                  <span className="checkout-success-mark">✓</span>
                  <p className="eyebrow ink-eyebrow">Thank you / {formatPrice(checkoutTotal)}</p>
                  <h3>Your order is<br /><em>in motion.</em></h3>
                  <p>We have reserved your NOIR selection. A confirmation and tracking details will arrive at the email supplied.</p>
                  <button type="button" className="checkout-return" onClick={() => setCheckoutOpen(false)}>
                    Return to the house <ArrowRight size={15} strokeWidth={1.25} />
                  </button>
                </div>
              ) : (
                <form className="checkout-form" onSubmit={handleCheckoutSubmit}>
                  <div className="checkout-fields">
                    <fieldset>
                      <legend>Contact</legend>
                      <label>
                        Email address
                        <input type="email" required value={checkoutForm.email} onChange={(event) => updateCheckoutField('email', event.target.value)} />
                      </label>
                    </fieldset>
                    <fieldset>
                      <legend>Delivery</legend>
                      <div className="checkout-field-row">
                        <label>
                          First name
                          <input required value={checkoutForm.firstName} onChange={(event) => updateCheckoutField('firstName', event.target.value)} />
                        </label>
                        <label>
                          Last name
                          <input required value={checkoutForm.lastName} onChange={(event) => updateCheckoutField('lastName', event.target.value)} />
                        </label>
                      </div>
                      <label>
                        Address
                        <input required value={checkoutForm.address} onChange={(event) => updateCheckoutField('address', event.target.value)} />
                      </label>
                      <div className="checkout-field-row">
                        <label>
                          City
                          <input required value={checkoutForm.city} onChange={(event) => updateCheckoutField('city', event.target.value)} />
                        </label>
                        <label>
                          PIN code
                          <input required inputMode="numeric" pattern="[0-9]{6}" value={checkoutForm.postalCode} onChange={(event) => updateCheckoutField('postalCode', event.target.value)} />
                        </label>
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend>Payment</legend>
                      <label>
                        Card number
                        <input required inputMode="numeric" pattern="[0-9 ]{12,19}" placeholder="0000 0000 0000 0000" value={checkoutForm.card} onChange={(event) => updateCheckoutField('card', event.target.value)} />
                      </label>
                      <div className="checkout-field-row">
                        <label>
                          Expiry
                          <input required placeholder="MM / YY" value={checkoutForm.expiry} onChange={(event) => updateCheckoutField('expiry', event.target.value)} />
                        </label>
                        <label>
                          CVV
                          <input required inputMode="numeric" pattern="[0-9]{3,4}" value={checkoutForm.cvv} onChange={(event) => updateCheckoutField('cvv', event.target.value)} />
                        </label>
                      </div>
                    </fieldset>
                  </div>
                  <aside className="checkout-summary">
                    <p className="eyebrow ink-eyebrow">Your selection</p>
                    <div className="checkout-summary-items">
                      {cartItems.map((item) => (
                        <div key={`${item.id}-${item.size}-${item.color}`}>
                          <span>{item.name} <small>× {item.quantity}</small></span>
                          <strong>{formatPrice(item.price * item.quantity)}</strong>
                        </div>
                      ))}
                    </div>
                    <div className="checkout-summary-total">
                      <span>Total</span>
                      <strong>{formatPrice(subtotal)}</strong>
                    </div>
                    <button type="submit" className="checkout-button">
                      <span>Place order</span><ArrowRight size={16} strokeWidth={1.25} />
                    </button>
                    <p>Secure checkout · Free shipping over {formatPrice(12000)}</p>
                  </aside>
                </form>
              )}
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  )
}

export default App
