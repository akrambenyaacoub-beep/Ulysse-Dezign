// src/pages/Boutique.jsx
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { supabaseErp } from '../lib/supabaseErp';
import { useAuth } from '../hooks/useAuth';
import StickerOrderForm from '../components/StickerOrderForm';

// 👇 IMPORTATION DE VOS ICÔNES
import iconStickers from '../assets/icon-stickers.png';
import iconSignaletique from '../assets/icon-signaletique.png';
import iconPapeterie from '../assets/icon-papeterie.png';
import iconMenu from '../assets/icon-menu.png';
import iconImpression from '../assets/icon-impression.png';
import iconDigital from '../assets/icon-digital.png';

// 👇 Si vous souhaitez utiliser votre image d'arabesque exacte, décommentez :
// import arabesqueBg from '../assets/arabesque.png';

const Boutique = () => {
  const { profile, loading: authLoading } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [showStickerForm, setShowStickerForm] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Carrousel Hero
  const carouselRef = useRef(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  const isAdmin =
    profile?.role === 'admin' ||
    profile?.role === 'gerant' ||
    profile?.role === 'gestionnaire';

  // =====================================================
  // CATÉGORIES
  // =====================================================
  const categories = [
    {
      id: 'all',
      label: 'Tout voir',
      customIcon: null,
      color: 'bg-[#0D3B8E]',
      subcategories: null,
    },
    {
      id: 'papeterie',
      label: 'Papeterie',
      customIcon: iconPapeterie,
      color: 'bg-[#2A5A9B]',
      subcategories: [
        'Cartes de visite',
        'Enveloppes',
        'Papier à lettres',
        'Bloc-notes',
        'Carnets',
        "Papier d'art",
      ],
    },
    {
      id: 'signaletique',
      label: 'Signalétique',
      customIcon: iconSignaletique,
      color: 'bg-[#1359A9]',
      subcategories: [
        'Enseignes LED',
        'Panneaux',
        'Vitrophanie',
        'Lettrage adhésif',
        'Totems',
        'Signalétique intérieure',
      ],
    },
    {
      id: 'impression',
      label: 'Impression',
      customIcon: iconImpression,
      color: 'bg-[#4A7ABF]',
      subcategories: [
        'Offset',
        'Numérique',
        'Grand format',
        'UV',
        'Sublimation',
        'Écologique',
      ],
    },
    {
      id: 'digital',
      label: 'Digital',
      customIcon: iconDigital,
      color: 'bg-[#7A5ABF]',
      subcategories: [
        'Design graphique',
        'Montage vidéo',
        'Retouche photo',
        'Animation 3D',
        'Réalité augmentée',
        'Webdesign',
      ],
    },
    {
      id: 'stickers',
      label: 'Stickers',
      customIcon: iconStickers,
      color: 'bg-[#F5B233]',
      subcategories: [
        'Die-cut',
        'Vinyle',
        'Transparent',
        'Waterproof',
        'Holographique',
        '3D',
        'Gonflable',
      ],
    },
    {
      id: 'menu',
      label: 'Menus & Cartes',
      customIcon: iconMenu,
      color: 'bg-[#D4A83A]',
      subcategories: [
        'Menus restaurateurs',
        'Cartes des vins',
        'Cartes postales',
        'Faire-part',
        'Invitations',
        'Marque-places',
      ],
    },
    {
      id: 'packaging',
      label: 'Packaging',
      customIcon: null,
      color: 'bg-[#F5B233]',
      subcategories: [
        'Boîtes',
        'Sacs',
        'Étiquettes',
        'Emballage cadeau',
        'Coffrets',
        'Pochons',
      ],
    },
    {
      id: 'autres',
      label: 'Autres',
      customIcon: null,
      color: 'bg-[#6B7280]',
      subcategories: [
        'Goodies',
        'Objets publicitaires',
        'Banderoles',
        'Roll-ups',
        'Kits',
        'Sur mesure',
      ],
    },
  ];

  const categoryMapping = {
    papeterie: [
      'Cartes de visite',
      'Enveloppes',
      'Papier à lettres',
      'Bloc-notes',
      'Carnets',
      "Papier d'art",
    ],
    signaletique: [
      'Enseignes LED',
      'Panneaux',
      'Vitrophanie',
      'Lettrage adhésif',
      'Totems',
      'Signalétique intérieure',
    ],
    impression: [
      'Offset',
      'Numérique',
      'Grand format',
      'UV',
      'Sublimation',
      'Écologique',
    ],
    digital: [
      'Design graphique',
      'Montage vidéo',
      'Retouche photo',
      'Animation 3D',
      'Réalité augmentée',
      'Webdesign',
    ],
    stickers: [
      'Die-cut',
      'Vinyle',
      'Transparent',
      'Waterproof',
      'Holographique',
      '3D',
      'Gonflable',
    ],
    menu: [
      'Menus restaurateurs',
      'Cartes des vins',
      'Cartes postales',
      'Faire-part',
      'Invitations',
      'Marque-places',
    ],
    packaging: [
      'Boîtes',
      'Sacs',
      'Étiquettes',
      'Emballage cadeau',
      'Coffrets',
      'Pochons',
    ],
    autres: [
      'Goodies',
      'Objets publicitaires',
      'Banderoles',
      'Roll-ups',
      'Kits',
      'Sur mesure',
    ],
  };

  // =====================================================
  // RÉCUPÉRER LES PRODUITS
  // =====================================================
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const { data, error } = await supabaseErp
          .from('erp_produits')
          .select('*')
          .order('featured', { ascending: false })
          .order('nom', { ascending: true });

        if (error) throw error;
        setProducts(data || []);
      } catch (err) {
        console.error('❌ Erreur chargement produits:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // =====================================================
  // PANIER & SCROLL
  // =====================================================
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);

    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      const cart = JSON.parse(savedCart);
      setCartCount(cart.reduce((total, item) => total + item.quantity, 0));
    }
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const heroProducts = products.slice(0, 4);

  // =====================================================
  // HELPERS CATÉGORIES
  // =====================================================
  const getCategoryCount = (catId) => {
    if (catId === 'all') return products.length;
    const vals = categoryMapping[catId] || [];
    return products.filter((p) => vals.includes(p.categorie)).length;
  };

  const activeCategoryData = categories.find((c) => c.id === selectedCategory);

  // =====================================================
  // FILTRER & TRIER
  // =====================================================
  const filteredProducts = products
    .filter((product) => {
      let matchCategory = selectedCategory === 'all';
      if (!matchCategory) {
        const categoryValues = categoryMapping[selectedCategory] || [];
        matchCategory = categoryValues.includes(product.categorie);
      }
      const matchSubcategory =
        !selectedSubcategory || product.categorie === selectedSubcategory;
      const matchSearch =
        (product.nom || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (product.description || '')
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      return matchCategory && matchSubcategory && matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return (a.prix || 0) - (b.prix || 0);
      if (sortBy === 'price-desc') return (b.prix || 0) - (a.prix || 0);
      if (sortBy === 'name') return (a.nom || '').localeCompare(b.nom || '');
      return 0;
    });

  // =====================================================
  // PANIER & FORMULAIRE STICKER
  // =====================================================
  const addToCart = (product) => {
    const savedCart = localStorage.getItem('cart');
    let cart = savedCart ? JSON.parse(savedCart) : [];
    const existingItem = cart.find((item) => item.id === product.id);
    if (existingItem) existingItem.quantity += 1;
    else {
      cart.push({
        id: product.id,
        name: product.nom,
        price: product.prix || 0,
        image: product.image_url || '/placeholder-product.jpg',
        quantity: 1,
        categorie: product.categorie,
      });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    setCartCount(cart.reduce((total, item) => total + item.quantity, 0));
  };

  const openStickerForm = (product) => {
    setSelectedProduct(product);
    setShowStickerForm(true);
  };

  // =====================================================
  // CARROUSEL HERO
  // =====================================================
  const scrollToSlide = (index) => {
    if (!carouselRef.current) return;
    const slideWidth = carouselRef.current.clientWidth;
    carouselRef.current.scrollTo({
      left: slideWidth * index,
      behavior: 'smooth',
    });
    setCurrentSlide(index);
  };

  const nextSlide = () =>
    scrollToSlide((currentSlide + 1) % heroProducts.length);
  const prevSlide = () =>
    scrollToSlide(
      (currentSlide - 1 + heroProducts.length) % heroProducts.length
    );

  useEffect(() => {
    if (heroProducts.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => {
        const next = (prev + 1) % heroProducts.length;
        if (carouselRef.current) {
          const slideWidth = carouselRef.current.clientWidth;
          carouselRef.current.scrollTo({
            left: slideWidth * next,
            behavior: 'smooth',
          });
        }
        return next;
      });
    }, 5500);
    return () => clearInterval(interval);
  }, [heroProducts.length]);

  // =====================================================
  // ÉTATS DE CHARGEMENT / ERREUR
  // =====================================================
  if (loading)
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#0D3B8E] border-t-[#F5B233]"></div>
      </div>
    );

  if (error)
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-center">
        <div>
          <span className="text-6xl block mb-4">⚠️</span>
          <p className="text-[#43474f] font-['Montserrat']">{error}</p>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#081b38] font-['Montserrat'] overflow-x-hidden pb-20">
      {/* FORMULAIRE STICKER */}
      {showStickerForm && (
        <StickerOrderForm
          product={selectedProduct || { name: 'Stickers Vinyle Premium' }}
          onClose={() => {
            setShowStickerForm(false);
            setSelectedProduct(null);
          }}
          onAddToCart={(item) => {
            const savedCart = localStorage.getItem('cart');
            let cart = savedCart ? JSON.parse(savedCart) : [];
            cart.push(item);
            localStorage.setItem('cart', JSON.stringify(cart));
            setCartCount(cart.reduce((total, i) => total + i.quantity, 0));
          }}
        />
      )}

      {/* HEADER */}
      <header
        className={`fixed top-0 w-full z-50 bg-[#F8FAFC]/95 backdrop-blur-md border-b border-[#F5B233]/30 transition-all duration-300 ${
          scrolled ? 'py-2 shadow-sm' : 'py-3'
        }`}
      >
        <div className="flex justify-between items-center px-4 sm:px-6 md:px-12 w-full max-w-[1280px] mx-auto">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-[#0D3B8E]"
            >
              <span className="material-symbols-outlined">menu</span>
            </button>
            <Link to="/" className="flex items-center gap-3">
              <span className="font-['Playfair_Display'] text-xl font-bold text-[#0D3B8E]">
                Ulysse <span className="text-[#F5B233]">DeZign</span>
              </span>
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <Link
              to="/"
              className="text-sm uppercase tracking-[0.1em] text-[#43474f] hover:text-[#F5B233] transition-colors"
            >
              Accueil
            </Link>
            <span className="text-sm uppercase tracking-[0.1em] text-[#F5B233] font-bold">
              Boutique
            </span>
            <Link
              to="/"
              className="text-sm uppercase tracking-[0.1em] text-[#43474f] hover:text-[#F5B233] transition-colors"
            >
              Services
            </Link>
          </nav>

          <div className="flex items-center gap-6">
            {!authLoading && profile && isAdmin && (
              <Link
                to="/admin/produits"
                className="hidden md:flex items-center gap-1.5 bg-[#0D3B8E] text-white px-4 py-2 rounded-full text-sm uppercase tracking-[0.1em] font-semibold hover:bg-[#061A45]"
              >
                <span className="material-symbols-outlined text-sm">
                  settings
                </span>
                Gestion
              </Link>
            )}
            <button className="text-[#0D3B8E] hover:text-[#F5B233]">
              <span className="material-symbols-outlined">search</span>
            </button>
            <Link
              to="/panier"
              className="relative text-[#0D3B8E] hover:text-[#F5B233]"
            >
              <span className="material-symbols-outlined">shopping_cart</span>
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#F5B233] text-[#061A45] text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>
            <Link
              to="/login"
              className="hidden md:block bg-[#0D3B8E] text-white px-6 py-2 rounded-full text-sm uppercase tracking-[0.1em] font-semibold hover:bg-[#061A45]"
            >
              Espace Équipage
            </Link>
          </div>
        </div>
      </header>

      {/* ============================================================
          HERO BOUTIQUE — Style Helloprint + Identité Ulysse Dezign
      ============================================================ */}
      <section className="relative pt-24 md:pt-28 pb-16 md:pb-24 overflow-hidden text-white bg-gradient-to-br from-[#061A45] via-[#0D3B8E] to-[#1349A8]">
        {/* Motif Arabesque géométrique SVG */}
        <svg
          className="absolute inset-0 w-full h-full opacity-[0.22] pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="arabesqueUlysse"
              x="0"
              y="0"
              width="120"
              height="120"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M60 8 L72 32 L98 24 L84 48 L112 60 L84 72 L98 96 L72 88 L60 112 L48 88 L22 96 L36 72 L8 60 L36 48 L22 24 L48 32 Z"
                fill="none"
                stroke="#2A63C9"
                strokeWidth="2.2"
              />
              <path
                d="M60 22 L68 40 L86 42 L72 56 L76 74 L60 66 L44 74 L48 56 L34 42 L52 40 Z"
                fill="none"
                stroke="#3B76E0"
                strokeWidth="1.6"
              />
              <rect
                x="52"
                y="52"
                width="16"
                height="16"
                transform="rotate(45 60 60)"
                fill="none"
                stroke="#F5B233"
                strokeWidth="0.8"
                opacity="0.4"
              />
              <circle
                cx="0"
                cy="0"
                r="10"
                fill="none"
                stroke="#2A63C9"
                strokeWidth="1.8"
              />
              <circle
                cx="120"
                cy="0"
                r="10"
                fill="none"
                stroke="#2A63C9"
                strokeWidth="1.8"
              />
              <circle
                cx="0"
                cy="120"
                r="10"
                fill="none"
                stroke="#2A63C9"
                strokeWidth="1.8"
              />
              <circle
                cx="120"
                cy="120"
                r="10"
                fill="none"
                stroke="#2A63C9"
                strokeWidth="1.8"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#arabesqueUlysse)" />
        </svg>

        {/* Halos lumineux */}
        <div className="absolute top-[-15%] left-[-10%] w-[550px] h-[550px] bg-[#F5B233]/15 rounded-full blur-[130px] pointer-events-none"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-[#3B76E0]/30 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 md:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
            {/* COLONNE GAUCHE : TEXTE */}
            <div className="text-center lg:text-left">
              <span className="inline-flex items-center gap-2.5 border border-[#F5B233]/50 bg-[#061A45]/60 backdrop-blur-md px-4 py-1.5 rounded-full mb-6">
                <span className="w-2 h-2 rounded-full bg-[#F5B233] animate-pulse"></span>
                <span className="text-xs uppercase tracking-[0.2em] text-[#F5B233] font-bold">
                  Boutique Ulysse Dezign • أوليس
                </span>
              </span>

              <h1 className="font-['Playfair_Display'] text-4xl sm:text-5xl lg:text-[3.6rem] font-bold leading-[1.12] mb-6">
                L'Excellence de
                <br />
                l'Impression{' '}
                <span className="text-[#F5B233] relative inline-block">
                  à Portée de Clic
                  <svg
                    className="absolute -bottom-2 left-0 w-full"
                    height="8"
                    viewBox="0 0 280 8"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M3 6C85 2 195 2 277 6"
                      stroke="#F5B233"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="text-blue-100/90 text-base sm:text-lg mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Papeterie, signalétique, stickers sur mesure et supports grand
                format. Des finitions premium inspirées de l'art géométrique,
                imprimées avec précision et livrées rapidement.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <button
                  onClick={() =>
                    document
                      .getElementById('catalogue')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="w-full sm:w-auto bg-[#F5B233] text-[#061A45] px-8 py-3.5 rounded-full font-bold hover:bg-[#FFCA57] transition-all duration-300 shadow-[0_10px_30px_-8px_rgba(245,178,51,0.65)] hover:shadow-[0_15px_40px_-8px_rgba(245,178,51,0.85)] hover:-translate-y-0.5 inline-flex items-center justify-center gap-2"
                >
                  Découvrir le catalogue
                  <span className="material-symbols-outlined text-lg">
                    arrow_forward
                  </span>
                </button>
                <Link
                  to="/panier"
                  className="w-full sm:w-auto border border-white/30 bg-white/10 backdrop-blur-sm text-white px-8 py-3.5 rounded-full font-semibold hover:bg-white/20 transition-all duration-300 inline-flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-lg">
                    shopping_cart
                  </span>
                  Mon panier {cartCount > 0 && `(${cartCount})`}
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-7 gap-y-3 mt-10 pt-7 border-t border-white/15">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#F5B233] text-xl">
                    local_shipping
                  </span>
                  <span className="text-sm text-blue-100">Express 24h</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#F5B233] text-xl">
                    workspace_premium
                  </span>
                  <span className="text-sm text-blue-100">
                    Finitions Premium
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#F5B233] text-xl">
                    verified_user
                  </span>
                  <span className="text-sm text-blue-100">
                    Paiement Sécurisé
                  </span>
                </div>
              </div>
            </div>

            {/* COLONNE DROITE : CARROUSEL PRODUITS */}
            <div className="relative">
              {heroProducts.length > 0 ? (
                <>
                  <div className="absolute -inset-3 bg-gradient-to-tr from-[#F5B233]/25 via-transparent to-[#3B76E0]/30 rounded-[2rem] blur-2xl pointer-events-none"></div>

                  <div className="relative rounded-[1.8rem] border-2 border-[#F5B233]/60 bg-[#061A45]/70 backdrop-blur-md p-3 shadow-2xl">
                    <div className="flex items-center justify-between px-3 pb-2.5 pt-1">
                      <span className="text-[11px] uppercase tracking-[0.18em] text-[#F5B233] font-bold flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-sm">
                          auto_awesome
                        </span>
                        Sélection Ulysse
                      </span>
                      <span className="text-[11px] text-blue-200/70">
                        {currentSlide + 1} / {heroProducts.length}
                      </span>
                    </div>

                    <div
                      ref={carouselRef}
                      className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar rounded-2xl"
                      style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                    >
                      {heroProducts.map((product) => {
                        const isSticker =
                          product.categorie?.toLowerCase().includes('sticker') ||
                          product.nom?.toLowerCase().includes('sticker');
                        return (
                          <div
                            key={product.id}
                            className="snap-center shrink-0 w-full relative group"
                          >
                            <div className="relative aspect-[4/5] sm:aspect-[5/5] overflow-hidden rounded-xl bg-[#0A2359]">
                              <img
                                src={
                                  product.image_url ||
                                  '/placeholder-product.jpg'
                                }
                                alt={product.nom}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                onError={(e) => {
                                  e.target.src = '/placeholder-product.jpg';
                                }}
                              />

                              <div className="absolute inset-0 bg-gradient-to-t from-[#061A45] via-[#061A45]/45 to-transparent"></div>

                              {product.categorie && (
                                <span className="absolute top-4 left-4 bg-[#F5B233] text-[#061A45] text-[10px] uppercase tracking-widest font-extrabold px-3 py-1.5 rounded-full shadow">
                                  {product.categorie}
                                </span>
                              )}

                              {product.featured && (
                                <span className="absolute top-4 right-4 bg-[#0D3B8E]/90 border border-[#F5B233]/60 text-white text-[10px] uppercase tracking-widest font-bold px-3 py-1.5 rounded-full flex items-center gap-1">
                                  <span
                                    className="material-symbols-outlined text-xs text-[#F5B233]"
                                    style={{
                                      fontVariationSettings: "'FILL' 1",
                                    }}
                                  >
                                    star
                                  </span>
                                  Coup de cœur
                                </span>
                              )}

                              <div className="absolute bottom-0 left-0 right-0 p-5">
                                <h3 className="font-['Playfair_Display'] text-xl sm:text-2xl font-bold text-white mb-1.5 line-clamp-1">
                                  {product.nom}
                                </h3>
                                {product.description && (
                                  <p className="text-blue-100/80 text-sm mb-3.5 line-clamp-2">
                                    {product.description}
                                  </p>
                                )}
                                <div className="flex items-center justify-between gap-3">
                                  <span className="font-['Playfair_Display'] text-2xl font-bold text-[#F5B233]">
                                    {product.prix !== undefined
                                      ? `${product.prix} DT`
                                      : 'Sur devis'}
                                  </span>
                                  {isSticker ? (
                                    <button
                                      onClick={() => openStickerForm(product)}
                                      className="bg-[#F5B233] text-[#061A45] px-5 py-2.5 rounded-full text-xs uppercase tracking-widest font-extrabold hover:bg-[#FFCA57] transition-colors inline-flex items-center gap-1.5 shadow-lg"
                                    >
                                      <span className="material-symbols-outlined text-sm">
                                        palette
                                      </span>
                                      Personnaliser
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => addToCart(product)}
                                      disabled={product.stock === 0}
                                      className="bg-[#F5B233] text-[#061A45] px-5 py-2.5 rounded-full text-xs uppercase tracking-widest font-extrabold hover:bg-[#FFCA57] transition-colors inline-flex items-center gap-1.5 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      <span className="material-symbols-outlined text-sm">
                                        add_shopping_cart
                                      </span>
                                      {product.stock === 0
                                        ? 'Indisponible'
                                        : 'Ajouter'}
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {heroProducts.length > 1 && (
                      <>
                        <button
                          onClick={prevSlide}
                          aria-label="Produit précédent"
                          className="absolute top-1/2 -translate-y-1/2 left-5 w-10 h-10 rounded-full bg-[#061A45]/80 backdrop-blur-md border border-[#F5B233]/50 text-white flex items-center justify-center hover:bg-[#F5B233] hover:text-[#061A45] transition-all duration-300"
                        >
                          <span className="material-symbols-outlined">
                            chevron_left
                          </span>
                        </button>
                        <button
                          onClick={nextSlide}
                          aria-label="Produit suivant"
                          className="absolute top-1/2 -translate-y-1/2 right-5 w-10 h-10 rounded-full bg-[#061A45]/80 backdrop-blur-md border border-[#F5B233]/50 text-white flex items-center justify-center hover:bg-[#F5B233] hover:text-[#061A45] transition-all duration-300"
                        >
                          <span className="material-symbols-outlined">
                            chevron_right
                          </span>
                        </button>
                      </>
                    )}
                  </div>

                  {heroProducts.length > 1 && (
                    <div className="flex justify-center gap-2 mt-5">
                      {heroProducts.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => scrollToSlide(idx)}
                          aria-label={`Aller au produit ${idx + 1}`}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            idx === currentSlide
                              ? 'w-8 bg-[#F5B233]'
                              : 'w-2 bg-white/30 hover:bg-white/60'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="relative rounded-3xl overflow-hidden border border-[#F5B233]/40 bg-[#061A45]/60 aspect-[4/5] flex items-center justify-center">
                  <div className="text-center p-8">
                    <span className="material-symbols-outlined text-6xl text-[#F5B233]/60 mb-4">
                      inventory_2
                    </span>
                    <p className="text-blue-100/80">
                      Aucun produit disponible pour le moment.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
    FILTRES & CATÉGORIES — Minimaliste & pleine largeur
============================================================ */}
<section id="catalogue" className="w-full pt-8 pb-2">

  {/* ===== Barre compacte : recherche + tri + compteur (full width) ===== */}
  <div className="w-full px-4 sm:px-6 md:px-12 mb-4">
    <div className="flex items-center gap-2 sm:gap-3">
      <div className="relative flex-1 min-w-0">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
          <span className="material-symbols-outlined text-lg">search</span>
        </span>
        <input
          type="text"
          placeholder="Rechercher un produit..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#e5e7eb] text-sm focus:outline-none focus:border-[#F5B233] transition-all"
        />
      </div>
      <select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value)}
        className="px-3 py-2.5 rounded-full bg-white border border-[#e5e7eb] text-xs sm:text-sm focus:outline-none focus:border-[#F5B233] cursor-pointer shrink-0"
      >
        <option value="popular">Populaire</option>
        <option value="price-asc">Prix ↑</option>
        <option value="price-desc">Prix ↓</option>
      </select>
      <span className="hidden sm:inline text-xs text-[#43474f] whitespace-nowrap font-medium ml-1">
        {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''}
      </span>
    </div>
  </div>

  {/* ===== Strip catégories — pleine largeur (full bleed) ===== */}
  <div className="relative w-full">
    <div className="flex gap-1.5 sm:gap-2 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-2 px-4 sm:px-6 md:px-12">
      {categories.map((cat) => {
        const isActive = selectedCategory === cat.id;
        const count = getCategoryCount(cat.id);
        const fallbackIcon =
          cat.id === 'packaging'
            ? 'inventory_2'
            : cat.id === 'autres'
            ? 'redeem'
            : 'category';

        return (
          <button
            key={cat.id}
            onClick={() => {
              setSelectedCategory(cat.id);
              setSelectedSubcategory(null);
            }}
            className="snap-start shrink-0 md:shrink md:flex-1 md:min-w-0 flex flex-col items-center gap-1.5 py-1 group"
          >
            {/* Cercle icône */}
            <div
              className={`relative w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                isActive
                  ? 'bg-[#0D3B8E] ring-2 ring-[#F5B233] ring-offset-2 ring-offset-[#F8FAFC] scale-105'
                  : 'bg-white border border-[#e5e7eb] group-hover:border-[#F5B233] group-hover:scale-105'
              }`}
            >
              {cat.customIcon ? (
                <img
                  src={cat.customIcon}
                  alt={cat.label}
                  className={`w-6 h-6 sm:w-7 sm:h-7 object-contain transition-all ${
                    isActive ? '' : 'opacity-80 group-hover:opacity-100'
                  }`}
                />
              ) : (
                <span
                  className={`material-symbols-outlined text-[22px] sm:text-2xl transition-colors ${
                    isActive
                      ? 'text-[#F5B233]'
                      : 'text-[#0D3B8E] group-hover:text-[#F5B233]'
                  }`}
                >
                  {cat.id === 'all' ? 'grid_view' : fallbackIcon}
                </span>
              )}

              {/* Micro-badge compteur */}
              {count > 0 && (
                <span
                  className={`absolute -top-0.5 -right-0.5 text-[9px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center ${
                    isActive
                      ? 'bg-[#F5B233] text-[#061A45]'
                      : 'bg-white text-gray-400 border border-[#e5e7eb]'
                  }`}
                >
                  {count}
                </span>
              )}
            </div>

            {/* Label */}
            <span
              className={`text-[10px] sm:text-[11px] font-semibold leading-tight text-center transition-colors ${
                isActive
                  ? 'text-[#0D3B8E]'
                  : 'text-gray-500 group-hover:text-[#0D3B8E]'
              }`}
            >
              {cat.label}
            </span>
          </button>
        );
      })}
    </div>

    {/* Indice de scroll mobile (dégradé à droite) */}
    <div className="absolute top-0 right-0 h-full w-8 bg-gradient-to-l from-[#F8FAFC] to-transparent pointer-events-none md:hidden" />
  </div>

  {/* ===== Sous-catégories — chips inline pleine largeur ===== */}
  {activeCategoryData?.subcategories?.length > 0 && (
    <div className="w-full px-4 sm:px-6 md:px-12 mt-3">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 animate-fadeIn">
        <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 shrink-0 mr-1">
          {activeCategoryData.label} :
        </span>
        {activeCategoryData.subcategories.map((sub) => (
          <button
            key={sub}
            onClick={() =>
              setSelectedSubcategory(selectedSubcategory === sub ? null : sub)
            }
            className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-semibold transition-all border ${
              selectedSubcategory === sub
                ? 'bg-[#0D3B8E] text-white border-[#0D3B8E]'
                : 'bg-white text-[#43474f] border-[#e5e7eb] hover:border-[#F5B233] hover:text-[#0D3B8E]'
            }`}
          >
            {sub}
          </button>
        ))}
        {selectedSubcategory && (
          <button
            onClick={() => setSelectedSubcategory(null)}
            className="shrink-0 text-[10px] text-gray-400 hover:text-[#0D3B8E] underline ml-1"
          >
            Effacer
          </button>
        )}
      </div>
    </div>
  )}
</section>

      {/* ============================================================
          GRILLE PRODUITS
      ============================================================ */}
      <section className="px-4 sm:px-6 md:px-12 py-6">
        <div className="max-w-[1280px] mx-auto">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-20">
              <span className="text-6xl block mb-4">🔍</span>
              <h3 className="text-2xl font-['Playfair_Display'] text-[#0D3B8E] mb-2">
                Aucun produit trouvé
              </h3>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedSubcategory(null);
                  setSearchQuery('');
                }}
                className="mt-4 bg-[#0D3B8E] text-white px-6 py-2 rounded-full hover:bg-[#061A45] transition-colors"
              >
                Voir tous les produits
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {filteredProducts.map((product) => {
                const isSticker =
                  product.categorie?.toLowerCase().includes('sticker') ||
                  product.nom?.toLowerCase().includes('sticker');
                return (
                  <div
                    key={product.id}
                    className="group bg-white rounded-2xl border border-[#e5e7eb] hover:border-[#F5B233] transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl overflow-hidden"
                  >
                    <div className="relative aspect-square overflow-hidden bg-[#F8FAFC]">
                      <img
                        src={product.image_url || '/placeholder-product.jpg'}
                        alt={product.nom}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        loading="lazy"
                        onError={(e) => {
                          e.target.src = '/placeholder-product.jpg';
                        }}
                      />
                      <div className="absolute inset-0 bg-[#0D3B8E]/65 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                        {isSticker ? (
                          <button
                            onClick={() => openStickerForm(product)}
                            className="bg-[#F5B233] text-[#061A45] px-5 py-2.5 rounded-full text-xs uppercase font-bold transform scale-90 group-hover:scale-100 shadow-lg"
                          >
                            🎨 Personnaliser
                          </button>
                        ) : (
                          <button
                            onClick={() => addToCart(product)}
                            disabled={product.stock === 0}
                            className="bg-[#F5B233] text-[#061A45] px-5 py-2.5 rounded-full text-xs uppercase font-bold transform scale-90 group-hover:scale-100 shadow-lg"
                          >
                            {product.stock === 0 ? 'Indisponible' : 'Ajouter'}
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-['Playfair_Display'] text-base text-[#0D3B8E] font-semibold line-clamp-1">
                        {product.nom}
                      </h3>
                      <div className="pt-3 flex justify-between items-center mt-2 border-t border-[#e5e7eb]">
                        <span className="font-['Playfair_Display'] text-lg text-[#0D3B8E] font-bold">
                          {product.prix !== undefined
                            ? `${product.prix} DT`
                            : 'Sur devis'}
                        </span>
                        <button
                          onClick={() => addToCart(product)}
                          className="bg-[#0D3B8E] text-white px-4 py-1.5 rounded-full text-[10px] sm:text-xs uppercase tracking-widest font-semibold hover:bg-[#061A45] transition-colors"
                        >
                          Ajouter
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* AVANTAGES */}
      <section className="py-16 px-4 sm:px-6 md:px-12 bg-[#0D3B8E] text-white mt-8 relative overflow-hidden">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 text-center relative z-10">
          <div className="flex flex-col items-center">
            <span className="material-symbols-outlined text-[#F5B233] text-4xl mb-4">
              rocket_launch
            </span>
            <h3 className="font-['Playfair_Display'] text-xl mb-2 font-semibold">
              Express 24h
            </h3>
            <p className="text-sm text-white/75">
              Traitement prioritaire pour une livraison record.
            </p>
          </div>
          <div className="flex flex-col items-center">
            <span className="material-symbols-outlined text-[#F5B233] text-4xl mb-4">
              diamond
            </span>
            <h3 className="font-['Playfair_Display'] text-xl mb-2 font-semibold">
              Finitions Premium
            </h3>
            <p className="text-sm text-white/75">
              Un catalogue de textures et de dorures unique.
            </p>
          </div>
          <div className="flex flex-col items-center">
            <span className="material-symbols-outlined text-[#F5B233] text-4xl mb-4">
              verified_user
            </span>
            <h3 className="font-['Playfair_Display'] text-xl mb-2 font-semibold">
              Paiement Sécurisé
            </h3>
            <p className="text-sm text-white/75">
              Transactions protégées par cryptage SSL.
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#061A45] text-white border-t-2 border-[#F5B233]/30 px-4 sm:px-6 md:px-12 py-12">
        <div className="max-w-[1280px] mx-auto text-center md:text-left grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="font-['Playfair_Display'] text-2xl text-[#F5B233] font-bold mb-2">
              Ulysse Dezign
            </h3>
            <p className="text-sm text-white/50 italic">
              Plus qu'une imprimerie, une expérience.
            </p>
          </div>
          <div className="md:text-right flex flex-col justify-center">
            <p className="text-sm text-white/40">
              Djerba, Tunisie • +216 99 477 391
            </p>
            <p className="text-xs text-white/20 mt-2">
              © 2025 Ulysse Dezign. Tous droits réservés.
            </p>
          </div>
        </div>
      </footer>

      {/* BOTTOM NAV MOBILE */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-[#e5e7eb] z-50 flex justify-around items-center h-16">
        <Link
          to="/"
          className="flex flex-col items-center text-gray-400 hover:text-[#F5B233]"
        >
          <span className="material-symbols-outlined text-lg">home</span>
          <span className="text-[9px] uppercase tracking-wider">Accueil</span>
        </Link>
        <span className="flex flex-col items-center text-[#F5B233] font-semibold">
          <span
            className="material-symbols-outlined text-lg"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            storefront
          </span>
          <span className="text-[9px] uppercase tracking-wider">Boutique</span>
        </span>
        <Link
          to="/panier"
          className="flex flex-col items-center text-gray-400 hover:text-[#F5B233] relative"
        >
          <span className="material-symbols-outlined text-lg">
            shopping_cart
          </span>
          <span className="text-[9px] uppercase tracking-wider">Panier</span>
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-2 bg-[#F5B233] text-[#061A45] text-[8px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
              {cartCount}
            </span>
          )}
        </Link>
        <Link
          to="/login"
          className="flex flex-col items-center text-gray-400 hover:text-[#F5B233]"
        >
          <span className="material-symbols-outlined text-lg">person</span>
          <span className="text-[9px] uppercase tracking-wider">Compte</span>
        </Link>
      </nav>

      <style>{`
        .line-clamp-1 { display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
        .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.2s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default Boutique;