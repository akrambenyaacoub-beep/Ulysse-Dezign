// src/pages/Boutique.jsx
import { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabaseErp } from '../lib/supabaseErp';
import { useAuth } from '../hooks/useAuth';
import StickerOrderForm from '../components/StickerOrderForm';

import iconStickers from '../assets/icon-stickers.png';
import iconSignaletique from '../assets/icon-signaletique.png';
import iconPapeterie from '../assets/icon-papeterie.png';
import iconMenu from '../assets/icon-menu.png';
import iconImpression from '../assets/icon-impression.png';
import iconDigital from '../assets/icon-digital.png';

import bgBoutique from '../assets/bg boutique.png';

const Boutique = () => {
  const { profile, loading: authLoading } = useAuth();
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [showStickerForm, setShowStickerForm] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // La catégorie active vient de l'URL : /catalogue?cat=stickers
  const selectedCategory = searchParams.get('cat') || 'all';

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
    { id: 'all', label: 'Tout voir', customIcon: null, subcategories: null },
    { id: 'papeterie', label: 'Papeterie', customIcon: iconPapeterie, subcategories: ['Cartes de visite', 'Enveloppes', 'Papier à lettres', 'Bloc-notes', 'Carnets', "Papier d'art"] },
    { id: 'signaletique', label: 'Signalétique', customIcon: iconSignaletique, subcategories: ['Enseignes LED', 'Panneaux', 'Vitrophanie', 'Lettrage adhésif', 'Totems', 'Signalétique intérieure'] },
    { id: 'impression', label: 'Impression', customIcon: iconImpression, subcategories: ['Offset', 'Numérique', 'Grand format', 'UV', 'Sublimation', 'Écologique'] },
    { id: 'digital', label: 'Digital', customIcon: iconDigital, subcategories: ['Design graphique', 'Montage vidéo', 'Retouche photo', 'Animation 3D', 'Réalité augmentée', 'Webdesign'] },
    { id: 'stickers', label: 'Stickers', customIcon: iconStickers, subcategories: ['Die-cut', 'Vinyle', 'Transparent', 'Waterproof', 'Holographique', '3D', 'Gonflable'] },
    { id: 'menu', label: 'Menus & Cartes', customIcon: iconMenu, subcategories: ['Menus restaurateurs', 'Cartes des vins', 'Cartes postales', 'Faire-part', 'Invitations', 'Marque-places'] },
    { id: 'packaging', label: 'Packaging', customIcon: null, subcategories: ['Boîtes', 'Sacs', 'Étiquettes', 'Emballage cadeau', 'Coffrets', 'Pochons'] },
    { id: 'autres', label: 'Autres', customIcon: null, subcategories: ['Goodies', 'Objets publicitaires', 'Banderoles', 'Roll-ups', 'Kits', 'Sur mesure'] },
  ];

  const categoryMapping = {
    papeterie: ['Cartes de visite', 'Enveloppes', 'Papier à lettres', 'Bloc-notes', 'Carnets', "Papier d'art"],
    signaletique: ['Enseignes LED', 'Panneaux', 'Vitrophanie', 'Lettrage adhésif', 'Totems', 'Signalétique intérieure'],
    impression: ['Offset', 'Numérique', 'Grand format', 'UV', 'Sublimation', 'Écologique'],
    digital: ['Design graphique', 'Montage vidéo', 'Retouche photo', 'Animation 3D', 'Réalité augmentée', 'Webdesign'],
    stickers: ['Die-cut', 'Vinyle', 'Transparent', 'Waterproof', 'Holographique', '3D', 'Gonflable'],
    menu: ['Menus restaurateurs', 'Cartes des vins', 'Cartes postales', 'Faire-part', 'Invitations', 'Marque-places'],
    packaging: ['Boîtes', 'Sacs', 'Étiquettes', 'Emballage cadeau', 'Coffrets', 'Pochons'],
    autres: ['Goodies', 'Objets publicitaires', 'Banderoles', 'Roll-ups', 'Kits', 'Sur mesure'],
  };

  // =====================================================
  // EFFETS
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

  useEffect(() => {
    const loadCartCount = () => {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        const cart = JSON.parse(savedCart);
        setCartCount(cart.reduce((total, item) => total + item.quantity, 0));
      } else {
        setCartCount(0);
      }
    };
    loadCartCount();

    // Écouteur pour mise à jour temps réel depuis d'autres pages
    window.addEventListener('cart:updated', loadCartCount);
    return () => window.removeEventListener('cart:updated', loadCartCount);
  }, []);

  // Reset sous-catégorie quand la catégorie change (via URL)
  useEffect(() => {
    setSelectedSubcategory(null);
  }, [selectedCategory]);

  const heroProducts = products.slice(0, 4);

  // =====================================================
  // HELPERS
  // =====================================================
  const getCategoryCount = (catId) => {
    if (catId === 'all') return products.length;
    const vals = categoryMapping[catId] || [];
    return products.filter((p) => vals.includes(p.categorie)).length;
  };

  const activeCategoryData = categories.find((c) => c.id === selectedCategory);

  const filteredProducts = products
    .filter((product) => {
      let matchCategory = selectedCategory === 'all';
      if (!matchCategory) {
        const categoryValues = categoryMapping[selectedCategory] || [];
        matchCategory = categoryValues.includes(product.categorie);
      }
      const matchSubcategory = !selectedSubcategory || product.categorie === selectedSubcategory;
      const matchSearch =
        (product.nom || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (product.description || '').toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSubcategory && matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return (a.prix || 0) - (b.prix || 0);
      if (sortBy === 'price-desc') return (b.prix || 0) - (a.prix || 0);
      if (sortBy === 'name') return (a.nom || '').localeCompare(b.nom || '');
      return 0;
    });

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
    window.dispatchEvent(new Event('cart:updated'));
  };

  const openStickerForm = (product) => {
    setSelectedProduct(product);
    setShowStickerForm(true);
  };

  const scrollToSlide = (index) => {
    if (!carouselRef.current) return;
    const slideWidth = carouselRef.current.clientWidth;
    carouselRef.current.scrollTo({ left: slideWidth * index, behavior: 'smooth' });
    setCurrentSlide(index);
  };

  const nextSlide = () => scrollToSlide((currentSlide + 1) % heroProducts.length);
  const prevSlide = () => scrollToSlide((currentSlide - 1 + heroProducts.length) % heroProducts.length);

  useEffect(() => {
    if (heroProducts.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => {
        const next = (prev + 1) % heroProducts.length;
        if (carouselRef.current) {
          const slideWidth = carouselRef.current.clientWidth;
          carouselRef.current.scrollTo({ left: slideWidth * next, behavior: 'smooth' });
        }
        return next;
      });
    }, 5500);
    return () => clearInterval(interval);
  }, [heroProducts.length]);

  const goToCatalogue = () => {
    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
  };

  // =====================================================
  // CHARGEMENT / ERREUR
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

  // =====================================================
  // RENDU
  // =====================================================
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#081b38] font-['Montserrat'] overflow-x-hidden pb-20">

      {showStickerForm && (
        <StickerOrderForm
          product={selectedProduct || { name: 'Stickers Vinyle Premium' }}
          onClose={() => { setShowStickerForm(false); setSelectedProduct(null); }}
          onAddToCart={(item) => {
            const savedCart = localStorage.getItem('cart');
            let cart = savedCart ? JSON.parse(savedCart) : [];
            cart.push(item);
            localStorage.setItem('cart', JSON.stringify(cart));
            setCartCount(cart.reduce((total, i) => total + i.quantity, 0));
            window.dispatchEvent(new Event('cart:updated'));
          }}
        />
      )}

      {/* ============================================================
          NAVBAR 3 BANDES
      ============================================================ */}
      <header className="sticky top-0 z-50 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">

        {/* BANDE 1 — Utilitaire */}
        <div className="hidden lg:block bg-[#061A45] text-white/70 text-[11px]">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-12 flex justify-between items-center h-8">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-[#F5B233]">location_on</span>
                Djerba, Tunisie
              </span>
              <span className="text-white/20">|</span>
              <a href="tel:+21699477391" className="flex items-center gap-1.5 hover:text-[#F5B233] transition-colors">
                <span className="material-symbols-outlined text-sm text-[#F5B233]">call</span>
                +216 99 477 391
              </a>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/devis" className="hover:text-[#F5B233] transition-colors font-semibold text-white">
                Devis gratuit
              </Link>
              <span className="text-white/20">|</span>
              <Link to="/faq" className="hover:text-[#F5B233] transition-colors">FAQ</Link>
              <span className="text-white/20">|</span>
              {!authLoading && profile ? (
                <Link to="/erp/dashboard" className="hover:text-[#F5B233] transition-colors flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">shield</span>
                  Tableau de bord
                </Link>
              ) : (
                <Link to="/login" className="hover:text-[#F5B233] transition-colors">Espace équipage</Link>
              )}
            </div>
          </div>
        </div>

        {/* BANDE 2 — Principale */}
        <div className="bg-white border-b border-[#e5e7eb]">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-12 flex items-center justify-between gap-4 h-16">

            <Link to="/" className="flex items-center gap-2 shrink-0">
              <span className="font-['Playfair_Display'] text-xl sm:text-2xl font-bold text-[#0D3B8E]">
                Ulysse <span className="text-[#F5B233]">DeZign</span>
              </span>
            </Link>

            {/* Recherche centrale (desktop) */}
            <div className="hidden md:flex flex-1 max-w-2xl relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <span className="material-symbols-outlined text-xl">search</span>
              </span>
              <input
                type="text"
                placeholder="Rechercher un produit, une catégorie…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') goToCatalogue(); }}
                className="w-full pl-11 pr-10 py-2.5 rounded-full bg-[#F8FAFC] border border-[#e5e7eb] text-sm text-[#081b38] placeholder-gray-400 focus:outline-none focus:border-[#F5B233] focus:ring-2 focus:ring-[#F5B233]/20 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  aria-label="Effacer"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#0D3B8E]"
                >
                  <span className="material-symbols-outlined text-lg">close</span>
                </button>
              )}
            </div>

            {/* Actions droite */}
            <div className="flex items-center gap-3 sm:gap-5 shrink-0">
              <button
                onClick={goToCatalogue}
                aria-label="Rechercher"
                className="md:hidden text-[#0D3B8E] hover:text-[#F5B233] transition-colors"
              >
                <span className="material-symbols-outlined text-2xl">search</span>
              </button>

              <Link
                to={profile ? '/erp/dashboard' : '/compte/connexion'}
                className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-[#0D3B8E] hover:text-[#F5B233] transition-colors"
              >
                <span className="material-symbols-outlined text-2xl">account_circle</span>
                <span className="hidden md:inline">{profile ? 'Tableau' : 'Compte'}</span>
              </Link>

              <Link
                to="/panier"
                className="relative flex items-center gap-1.5 text-[#0D3B8E] hover:text-[#F5B233] transition-colors"
              >
                <span className="material-symbols-outlined text-2xl">shopping_cart</span>
                <span className="hidden md:inline text-sm font-semibold">Panier</span>
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 md:static md:ml-1 bg-[#F5B233] text-[#061A45] text-[10px] min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>

        {/* BANDE 3 — Catégories */}
        <div className="bg-[#F8FAFC] border-b border-[#e5e7eb]">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-12">
            <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar h-11 md:h-12">
              {categories.map((cat) => {
                const isActive = selectedCategory === cat.id;
                const count = getCategoryCount(cat.id);
                const fallbackIcon =
                  cat.id === 'packaging' ? 'inventory_2'
                  : cat.id === 'autres' ? 'redeem'
                  : 'category';
                const to = cat.id === 'all' ? '/catalogue' : `/catalogue?cat=${cat.id}`;

                return (
                  <Link
                    key={cat.id}
                    to={to}
                    className={`shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-[#0D3B8E] text-white shadow-[0_2px_8px_-2px_rgba(13,59,142,0.4)]'
                        : 'text-[#43474f] hover:bg-white hover:text-[#0D3B8E] hover:shadow-sm'
                    }`}
                  >
                    {cat.customIcon ? (
                      <img
                        src={cat.customIcon}
                        alt={cat.label}
                        className={`w-4 h-4 object-contain ${isActive ? '' : 'opacity-80'}`}
                      />
                    ) : (
                      <span className={`material-symbols-outlined text-base ${isActive ? 'text-[#F5B233]' : 'text-[#0D3B8E]'}`}>
                        {cat.id === 'all' ? 'grid_view' : fallbackIcon}
                      </span>
                    )}
                    <span>{cat.label}</span>
                    {count > 0 && (
                      <span className={`text-[10px] font-bold px-1.5 rounded-full ${isActive ? 'bg-[#F5B233] text-[#061A45]' : 'bg-white text-gray-400 border border-[#e5e7eb]'}`}>
                        {count}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* ============================================================
          HERO BOUTIQUE
      ============================================================ */}
      <section className="relative pt-12 md:pt-16 pb-16 md:pb-24 overflow-hidden text-white bg-[#061A45]">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `url(${bgBoutique})`,
            backgroundSize: '420px auto',
            backgroundRepeat: 'repeat',
            backgroundPosition: 'center',
            opacity: 0.55,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#061A45]/90 via-[#0D3B8E]/75 to-[#1349A8]/85 pointer-events-none" />
        <div className="absolute top-[-15%] left-[-10%] w-[550px] h-[550px] bg-[#F5B233]/15 rounded-full blur-[130px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-[#3B76E0]/30 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 md:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">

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
                  <svg className="absolute -bottom-2 left-0 w-full" height="8" viewBox="0 0 280 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 6C85 2 195 2 277 6" stroke="#F5B233" strokeWidth="3.5" strokeLinecap="round" />
                  </svg>
                </span>
              </h1>

              <p className="text-blue-100/90 text-base sm:text-lg mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Papeterie, signalétique, stickers sur mesure et supports grand format. Des finitions premium inspirées de l'art géométrique, imprimées avec précision et livrées rapidement.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <button
                  onClick={goToCatalogue}
                  className="w-full sm:w-auto bg-[#F5B233] text-[#061A45] px-8 py-3.5 rounded-full font-bold hover:bg-[#FFCA57] transition-all duration-300 shadow-[0_10px_30px_-8px_rgba(245,178,51,0.65)] hover:shadow-[0_15px_40px_-8px_rgba(245,178,51,0.85)] hover:-translate-y-0.5 inline-flex items-center justify-center gap-2"
                >
                  Découvrir le catalogue
                  <span className="material-symbols-outlined text-lg">arrow_forward</span>
                </button>
                <Link
                  to="/devis"
                  className="w-full sm:w-auto border border-white/30 bg-white/10 backdrop-blur-sm text-white px-8 py-3.5 rounded-full font-semibold hover:bg-white/20 transition-all duration-300 inline-flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-lg">request_quote</span>
                  Demander un devis
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-7 gap-y-3 mt-10 pt-7 border-t border-white/15">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#F5B233] text-xl">local_shipping</span>
                  <span className="text-sm text-blue-100">Express 24h</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#F5B233] text-xl">workspace_premium</span>
                  <span className="text-sm text-blue-100">Finitions Premium</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#F5B233] text-xl">verified_user</span>
                  <span className="text-sm text-blue-100">Paiement Sécurisé</span>
                </div>
              </div>
            </div>

            {/* Colonne droite : carrousel */}
            <div className="relative">
              {heroProducts.length > 0 ? (
                <>
                  <div className="absolute -inset-3 bg-gradient-to-tr from-[#F5B233]/25 via-transparent to-[#3B76E0]/30 rounded-[2rem] blur-2xl pointer-events-none"></div>

                  <div className="relative rounded-[1.8rem] border-2 border-[#F5B233]/60 bg-[#061A45]/70 backdrop-blur-md p-3 shadow-2xl">
                    <div className="flex items-center justify-between px-3 pb-2.5 pt-1">
                      <span className="text-[11px] uppercase tracking-[0.18em] text-[#F5B233] font-bold flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-sm">auto_awesome</span>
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
                        const isSticker = product.categorie?.toLowerCase().includes('sticker') || product.nom?.toLowerCase().includes('sticker');
                        return (
                          <div key={product.id} className="snap-center shrink-0 w-full relative group">
                            <div className="relative aspect-[4/5] sm:aspect-[5/5] overflow-hidden rounded-xl bg-[#0A2359]">
                              <img
                                src={product.image_url || '/placeholder-product.jpg'}
                                alt={product.nom}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                onError={(e) => { e.target.src = '/placeholder-product.jpg'; }}
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#061A45] via-[#061A45]/45 to-transparent"></div>

                              {product.categorie && (
                                <span className="absolute top-4 left-4 bg-[#F5B233] text-[#061A45] text-[10px] uppercase tracking-widest font-extrabold px-3 py-1.5 rounded-full shadow">
                                  {product.categorie}
                                </span>
                              )}
                              {product.featured && (
                                <span className="absolute top-4 right-4 bg-[#0D3B8E]/90 border border-[#F5B233]/60 text-white text-[10px] uppercase tracking-widest font-bold px-3 py-1.5 rounded-full flex items-center gap-1">
                                  <span className="material-symbols-outlined text-xs text-[#F5B233]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                                  Coup de cœur
                                </span>
                              )}

                              <div className="absolute bottom-0 left-0 right-0 p-5">
                                <h3 className="font-['Playfair_Display'] text-xl sm:text-2xl font-bold text-white mb-1.5 line-clamp-1">
                                  {product.nom}
                                </h3>
                                {product.description && (
                                  <p className="text-blue-100/80 text-sm mb-3.5 line-clamp-2">{product.description}</p>
                                )}
                                <div className="flex items-center justify-between gap-3">
                                  <span className="font-['Playfair_Display'] text-2xl font-bold text-[#F5B233]">
                                    {product.prix !== undefined ? `${product.prix} DT` : 'Sur devis'}
                                  </span>
                                  {isSticker ? (
                                    <button onClick={() => openStickerForm(product)} className="bg-[#F5B233] text-[#061A45] px-5 py-2.5 rounded-full text-xs uppercase tracking-widest font-extrabold hover:bg-[#FFCA57] transition-colors inline-flex items-center gap-1.5 shadow-lg">
                                      <span className="material-symbols-outlined text-sm">palette</span>
                                      Personnaliser
                                    </button>
                                  ) : (
                                    <Link
                                      to={`/p/${product.id}`}
                                      className="bg-[#F5B233] text-[#061A45] px-5 py-2.5 rounded-full text-xs uppercase tracking-widest font-extrabold hover:bg-[#FFCA57] transition-colors inline-flex items-center gap-1.5 shadow-lg"
                                    >
                                      <span className="material-symbols-outlined text-sm">visibility</span>
                                      Voir le produit
                                    </Link>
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
                        <button onClick={prevSlide} aria-label="Précédent" className="absolute top-1/2 -translate-y-1/2 left-5 w-10 h-10 rounded-full bg-[#061A45]/80 backdrop-blur-md border border-[#F5B233]/50 text-white flex items-center justify-center hover:bg-[#F5B233] hover:text-[#061A45] transition-all duration-300">
                          <span className="material-symbols-outlined">chevron_left</span>
                        </button>
                        <button onClick={nextSlide} aria-label="Suivant" className="absolute top-1/2 -translate-y-1/2 right-5 w-10 h-10 rounded-full bg-[#061A45]/80 backdrop-blur-md border border-[#F5B233]/50 text-white flex items-center justify-center hover:bg-[#F5B233] hover:text-[#061A45] transition-all duration-300">
                          <span className="material-symbols-outlined">chevron_right</span>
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
                            idx === currentSlide ? 'w-8 bg-[#F5B233]' : 'w-2 bg-white/30 hover:bg-white/60'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="relative rounded-3xl overflow-hidden border border-[#F5B233]/40 bg-[#061A45]/60 aspect-[4/5] flex items-center justify-center">
                  <div className="text-center p-8">
                    <span className="material-symbols-outlined text-6xl text-[#F5B233]/60 mb-4">inventory_2</span>
                    <p className="text-blue-100/80">Aucun produit disponible pour le moment.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          CATALOGUE (filtre, tri, sous-catégories, grille)
      ============================================================ */}
      <section id="catalogue" className="w-full pt-10 pb-2">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-12">

          {/* Titre contextuel */}
          {selectedCategory !== 'all' && activeCategoryData && (
            <div className="mb-6">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#F5B233] font-bold mb-1">
                Catégorie
              </p>
              <h2 className="font-['Playfair_Display'] text-3xl sm:text-4xl font-bold text-[#0D3B8E]">
                {activeCategoryData.label}
              </h2>
            </div>
          )}

          {/* Barre mobile : recherche + tri */}
          <div className="flex items-center gap-2 sm:gap-3 mb-6">
            <div className="relative flex-1 min-w-0 md:hidden">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                <span className="material-symbols-outlined text-lg">search</span>
              </span>
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#e5e7eb] text-sm focus:outline-none focus:border-[#F5B233] transition-all"
              />
            </div>

            <div className="flex items-center gap-2 sm:gap-3 ml-auto">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2.5 rounded-full bg-white border border-[#e5e7eb] text-xs sm:text-sm focus:outline-none focus:border-[#F5B233] cursor-pointer shrink-0"
              >
                <option value="popular">Populaire</option>
                <option value="price-asc">Prix ↑</option>
                <option value="price-desc">Prix ↓</option>
              </select>
              <span className="hidden sm:inline text-xs text-[#43474f] whitespace-nowrap font-medium">
                {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''}
              </span>
            </div>
          </div>

          {/* Sous-catégories (chips) */}
          {activeCategoryData?.subcategories?.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 animate-fadeIn">
                <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 shrink-0 mr-1">
                  Affiner :
                </span>
                {activeCategoryData.subcategories.map((sub) => (
                  <button
                    key={sub}
                    onClick={() => setSelectedSubcategory(selectedSubcategory === sub ? null : sub)}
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
                  <button onClick={() => setSelectedSubcategory(null)} className="shrink-0 text-[10px] text-gray-400 hover:text-[#0D3B8E] underline ml-1">
                    Effacer
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ============================================================
            GRILLE PRODUITS — cartes cliquables (patch Phase 2)
        ============================================================ */}
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-12">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-20">
              <span className="text-6xl block mb-4">🔍</span>
              <h3 className="text-2xl font-['Playfair_Display'] text-[#0D3B8E] mb-2">Aucun produit trouvé</h3>
              <Link
                to="/catalogue"
                className="inline-block mt-4 bg-[#0D3B8E] text-white px-6 py-2 rounded-full hover:bg-[#061A45] transition-colors"
              >
                Voir tous les produits
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {filteredProducts.map((product) => {
                return (
                  <div
                    key={product.id}
                    className="group bg-white rounded-2xl border border-[#e5e7eb] hover:border-[#F5B233] transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl overflow-hidden"
                  >
                    {/* Image cliquable → fiche produit */}
                    <Link
                      to={`/p/${product.id}`}
                      className="relative aspect-square overflow-hidden bg-[#F8FAFC] block"
                    >
                      <img
                        src={product.image_url || '/placeholder-product.jpg'}
                        alt={product.nom}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        loading="lazy"
                        onError={(e) => { e.target.src = '/placeholder-product.jpg'; }}
                      />
                      <div className="absolute inset-0 bg-[#0D3B8E]/65 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                        <span className="bg-white text-[#0D3B8E] px-5 py-2.5 rounded-full text-xs uppercase font-bold transform scale-90 group-hover:scale-100 shadow-lg inline-flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-base">visibility</span>
                          Voir le produit
                        </span>
                      </div>
                    </Link>

                    <div className="p-4">
                      {/* Titre cliquable → fiche produit */}
                      <Link to={`/p/${product.id}`}>
                        <h3 className="font-['Playfair_Display'] text-base text-[#0D3B8E] font-semibold line-clamp-1 hover:text-[#F5B233] transition-colors">
                          {product.nom}
                        </h3>
                      </Link>

                      <div className="pt-3 flex justify-between items-center mt-2 border-t border-[#e5e7eb]">
                        <span className="font-['Playfair_Display'] text-lg text-[#0D3B8E] font-bold">
                          {product.prix !== undefined ? `${product.prix} DT` : 'Sur devis'}
                        </span>
                        <button
                          onClick={() => addToCart(product)}
                          disabled={product.stock === 0}
                          className="bg-[#0D3B8E] text-white px-4 py-1.5 rounded-full text-[10px] sm:text-xs uppercase tracking-widest font-semibold hover:bg-[#061A45] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {product.stock === 0 ? 'Indispo.' : 'Ajouter'}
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
      <section className="py-16 px-4 sm:px-6 md:px-12 bg-[#0D3B8E] text-white mt-12 relative overflow-hidden">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 text-center relative z-10">
          <div className="flex flex-col items-center">
            <span className="material-symbols-outlined text-[#F5B233] text-4xl mb-4">rocket_launch</span>
            <h3 className="font-['Playfair_Display'] text-xl mb-2 font-semibold">Express 24h</h3>
            <p className="text-sm text-white/75">Traitement prioritaire pour une livraison record.</p>
          </div>
          <div className="flex flex-col items-center">
            <span className="material-symbols-outlined text-[#F5B233] text-4xl mb-4">diamond</span>
            <h3 className="font-['Playfair_Display'] text-xl mb-2 font-semibold">Finitions Premium</h3>
            <p className="text-sm text-white/75">Un catalogue de textures et de dorures unique.</p>
          </div>
          <div className="flex flex-col items-center">
            <span className="material-symbols-outlined text-[#F5B233] text-4xl mb-4">verified_user</span>
            <h3 className="font-['Playfair_Display'] text-xl mb-2 font-semibold">Paiement Sécurisé</h3>
            <p className="text-sm text-white/75">Transactions protégées par cryptage SSL.</p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#061A45] text-white border-t-2 border-[#F5B233]/30 px-4 sm:px-6 md:px-12 py-12">
        <div className="max-w-[1400px] mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            <div>
              <h3 className="font-['Playfair_Display'] text-2xl text-[#F5B233] font-bold mb-3">Ulysse DeZign</h3>
              <p className="text-sm text-white/50 italic mb-2">Plus qu'une imprimerie, une expérience.</p>
              <p className="text-xs text-white/30">Djerba, Tunisie</p>
            </div>
            <div>
              <h4 className="text-xs uppercase tracking-widest text-[#F5B233] font-bold mb-3">Boutique</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li><Link to="/catalogue" className="hover:text-[#F5B233] transition-colors">Tout le catalogue</Link></li>
                <li><Link to="/catalogue?cat=stickers" className="hover:text-[#F5B233] transition-colors">Stickers</Link></li>
                <li><Link to="/catalogue?cat=signaletique" className="hover:text-[#F5B233] transition-colors">Signalétique</Link></li>
                <li><Link to="/catalogue?cat=impression" className="hover:text-[#F5B233] transition-colors">Impression</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs uppercase tracking-widest text-[#F5B233] font-bold mb-3">Société</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li><Link to="/a-propos" className="hover:text-[#F5B233] transition-colors">À propos</Link></li>
                <li><Link to="/realisations" className="hover:text-[#F5B233] transition-colors">Réalisations</Link></li>
                <li><Link to="/services" className="hover:text-[#F5B233] transition-colors">Services</Link></li>
                <li><Link to="/accueil" className="hover:text-[#F5B233] transition-colors">Site vitrine</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs uppercase tracking-widest text-[#F5B233] font-bold mb-3">Aide</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li><Link to="/devis" className="hover:text-[#F5B233] transition-colors">Demander un devis</Link></li>
                <li><Link to="/faq" className="hover:text-[#F5B233] transition-colors">FAQ</Link></li>
                <li><Link to="/contact" className="hover:text-[#F5B233] transition-colors">Contact</Link></li>
                <li><a href="https://wa.me/21699477391" target="_blank" rel="noopener noreferrer" className="hover:text-[#F5B233] transition-colors">WhatsApp</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-white/40">
            <p>© 2025 Ulysse DeZign. Tous droits réservés.</p>
            <p>Djerba, Tunisie • +216 99 477 391</p>
          </div>
        </div>
      </footer>

      {/* BOTTOM NAV MOBILE */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-[#e5e7eb] z-50 flex justify-around items-center h-16 shadow-[0_-2px_10px_rgba(0,0,0,0.04)]">
        <Link to="/accueil" className="flex flex-col items-center text-gray-400 hover:text-[#F5B233]">
          <span className="material-symbols-outlined text-lg">home</span>
          <span className="text-[9px] uppercase tracking-wider">Vitrine</span>
        </Link>
        <Link to="/" className="flex flex-col items-center text-[#0D3B8E] font-semibold">
          <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>storefront</span>
          <span className="text-[9px] uppercase tracking-wider">Boutique</span>
        </Link>
        <Link to="/panier" className="flex flex-col items-center text-gray-400 hover:text-[#F5B233] relative">
          <span className="material-symbols-outlined text-lg">shopping_cart</span>
          <span className="text-[9px] uppercase tracking-wider">Panier</span>
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-2 bg-[#F5B233] text-[#061A45] text-[8px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
              {cartCount}
            </span>
          )}
        </Link>
        <Link to={profile ? '/erp/dashboard' : '/compte/connexion'} className="flex flex-col items-center text-gray-400 hover:text-[#F5B233]">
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