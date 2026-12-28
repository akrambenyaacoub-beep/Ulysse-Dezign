// src/pages/ProductDetail.jsx
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabaseErp } from '../lib/supabaseErp';
import StickerOrderForm from '../components/StickerOrderForm';
import SEO from '../components/SEO';
import { SITE_URL } from '../utils/siteConfig';
import { getProductUrl, extractIdFromSlug, slugify } from '../utils/slugify';

// ============================================================
// Configurateur par catégorie
// ============================================================
const CONFIGURATORS = {
  stickers: {
    sizes: [
      { id: 'S', label: 'Petit', dim: '5 × 5 cm', multiplier: 1 },
      { id: 'M', label: 'Moyen', dim: '10 × 10 cm', multiplier: 1.8 },
      { id: 'L', label: 'Grand', dim: '15 × 15 cm', multiplier: 2.8 },
    ],
    quantities: [
      { q: 50, factor: 1 },
      { q: 100, factor: 0.9 },
      { q: 250, factor: 0.8 },
      { q: 500, factor: 0.7 },
      { q: 1000, factor: 0.6 },
    ],
    finishes: [
      { id: 'mat', label: 'Mat', multiplier: 1 },
      { id: 'brillant', label: 'Brillant', multiplier: 1.05 },
      { id: 'holographique', label: 'Holographique', multiplier: 1.3 },
    ],
  },
  papeterie: {
    sizes: [
      { id: 'A5', label: 'A5', dim: '14,8 × 21 cm', multiplier: 0.6 },
      { id: 'A4', label: 'A4', dim: '21 × 29,7 cm', multiplier: 1 },
      { id: 'A3', label: 'A3', dim: '29,7 × 42 cm', multiplier: 1.8 },
    ],
    quantities: [
      { q: 50, factor: 1 },
      { q: 100, factor: 0.85 },
      { q: 250, factor: 0.75 },
      { q: 500, factor: 0.65 },
    ],
    finishes: [
      { id: 'standard', label: 'Standard 170g', multiplier: 1 },
      { id: 'premium', label: 'Premium 350g', multiplier: 1.25 },
      { id: 'luxe', label: 'Luxe 450g', multiplier: 1.55 },
    ],
  },
  impression: {
    sizes: [
      { id: 'S', label: 'Petit format', dim: 'A4', multiplier: 1 },
      { id: 'M', label: 'Format A3', dim: '29,7 × 42', multiplier: 1.6 },
      { id: 'L', label: 'Grand format', dim: '60 × 90', multiplier: 3.2 },
    ],
    quantities: [
      { q: 10, factor: 1 },
      { q: 50, factor: 0.85 },
      { q: 100, factor: 0.75 },
      { q: 250, factor: 0.65 },
      { q: 500, factor: 0.55 },
    ],
    finishes: [
      { id: 'standard', label: 'Standard', multiplier: 1 },
      { id: 'uv', label: 'Impression UV', multiplier: 1.3 },
    ],
  },
  default: {
    sizes: [
      { id: 'S', label: 'Standard', dim: '', multiplier: 1 },
      { id: 'M', label: 'Moyen', dim: '', multiplier: 1.5 },
      { id: 'L', label: 'Grand', dim: '', multiplier: 2.5 },
    ],
    quantities: [
      { q: 10, factor: 1 },
      { q: 50, factor: 0.9 },
      { q: 100, factor: 0.8 },
      { q: 500, factor: 0.7 },
    ],
    finishes: [
      { id: 'standard', label: 'Standard', multiplier: 1 },
    ],
  },
};

const getConfig = (categorie) => {
  const key = (categorie || '').toLowerCase();
  if (key.includes('sticker')) return CONFIGURATORS.stickers;
  if (key.includes('papeterie') || key.includes('carte')) return CONFIGURATORS.papeterie;
  if (key.includes('impression')) return CONFIGURATORS.impression;
  return CONFIGURATORS.default;
};

// Convertit un nom de catégorie DB → slug de route (/c/slug)
const getCategorySlug = (categorie) => {
  if (!categorie) return null;
  const lower = categorie.toLowerCase();
  if (lower.includes('sticker')) return 'stickers';
  if (lower.includes('papeterie') || lower.includes('carte')) return 'papeterie';
  if (lower.includes('signal')) return 'signaletique';
  if (lower.includes('impression')) return 'impression';
  if (lower.includes('digital')) return 'digital';
  if (lower.includes('menu')) return 'menu';
  if (lower.includes('packaging')) return 'packaging';
  if (lower.includes('goodies') || lower.includes('autre')) return 'autres';
  return slugify(categorie);
};

const ProductDetail = () => {
  // ✅ Phase 4 : le param peut être un slug ("nom-12" ou "nom-custom") ou un ID ("12")
  const { id: urlParam } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [sizeId, setSizeId] = useState(null);
  const [finishId, setFinishId] = useState(null);
  const [quantity, setQuantity] = useState(null);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [showStickerForm, setShowStickerForm] = useState(false);

  const isSticker =
    product?.categorie?.toLowerCase().includes('sticker') ||
    product?.nom?.toLowerCase().includes('sticker');

  // ============================================================
  // FETCH — slug exact → fallback ID → fallback nom
  // ============================================================
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);

        let data = null;

        // 1) Slug exact (produits avec slug en DB)
        const { data: bySlug } = await supabaseErp
          .from('erp_produits')
          .select('*')
          .eq('slug', urlParam)
          .maybeSingle();
        if (bySlug) data = bySlug;

        // 2) Fallback : extraire ID depuis "slug-12" ou "12"
        if (!data) {
          const extractedId = extractIdFromSlug(urlParam);
          if (extractedId) {
            const { data: byId } = await supabaseErp
              .from('erp_produits')
              .select('*')
              .eq('id', extractedId)
              .maybeSingle();
            if (byId) data = byId;
          }
        }

        // 3) Fallback : recherche par nom slugifié (si l'ID a changé)
        if (!data) {
          const { data: all } = await supabaseErp
            .from('erp_produits')
            .select('*');
          if (all) {
            const target = slugify(urlParam);
            data =
              all.find(
                (p) =>
                  slugify(p.nom) === target ||
                  slugify(p.nom) === target.replace(/-\d+$/, '')
              ) || null;
          }
        }

        if (!data) throw new Error('Produit introuvable');
        setProduct(data);

        // Config par défaut
        const cfg = getConfig(data.categorie);
        setSizeId(cfg.sizes[0].id);
        setFinishId(cfg.finishes[0].id);
        setQuantity(cfg.quantities[1]?.q || cfg.quantities[0].q);

        // Produits associés (même catégorie)
        if (data.categorie) {
          const { data: rel } = await supabaseErp
            .from('erp_produits')
            .select('*')
            .eq('categorie', data.categorie)
            .neq('id', data.id)
            .limit(4);
          setRelated(rel || []);
        }
      } catch (err) {
        console.error('❌ Erreur chargement produit:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [urlParam]);

  // ============================================================
  // LOADING / ERROR
  // ============================================================
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#0D3B8E] border-t-[#F5B233]"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-center px-4">
        <div>
          <span className="text-6xl block mb-4">⚠️</span>
          <p className="text-[#43474f] font-['Montserrat'] mb-6">
            {error || 'Produit introuvable'}
          </p>
          <Link
            to="/catalogue"
            className="bg-[#0D3B8E] text-white px-6 py-3 rounded-full hover:bg-[#061A45] transition-colors"
          >
            Retour au catalogue
          </Link>
        </div>
      </div>
    );
  }

  // ============================================================
  // CALCULS CONFIGURATEUR
  // ============================================================
  const cfg = getConfig(product.categorie);
  const size = cfg.sizes.find((s) => s.id === sizeId) || cfg.sizes[0];
  const finish = cfg.finishes.find((f) => f.id === finishId) || cfg.finishes[0];
  const qtyOpt = cfg.quantities.find((q) => q.q === quantity) || cfg.quantities[0];

  const basePrice = Number(product.prix) || 0;
  const unitPrice = basePrice * size.multiplier * finish.multiplier * qtyOpt.factor;
  const totalPrice = unitPrice * qtyOpt.q;

  const price = (n) => Number(n.toFixed(2));

  // ============================================================
  // SEO — Phase 4
  // ============================================================
  const seoTitle = `${product.nom} — Ulysse DeZign`;
  const seoDescription = product.description
    ? product.description.slice(0, 155)
    : `Achetez ${product.nom} en ligne chez Ulysse DeZign. Finitions premium, livraison rapide en Tunisie.`;
  const seoUrl = `${SITE_URL}${getProductUrl(product)}`;
  const categorySlug = getCategorySlug(product.categorie);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        '@id': `${seoUrl}#product`,
        name: product.nom,
        description: product.description || undefined,
        image: product.image_url || undefined,
        sku: String(product.id),
        category: product.categorie || undefined,
        brand: { '@type': 'Brand', name: 'Ulysse DeZign' },
        offers:
          product.prix !== undefined
            ? {
                '@type': 'Offer',
                url: seoUrl,
                price: Number(product.prix),
                priceCurrency: 'TND',
                availability:
                  product.stock === 0
                    ? 'https://schema.org/OutOfStock'
                    : 'https://schema.org/InStock',
                seller: { '@type': 'Organization', name: 'Ulysse DeZign' },
              }
            : undefined,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${seoUrl}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Accueil',
            item: SITE_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Catalogue',
            item: `${SITE_URL}/catalogue`,
          },
          ...(categorySlug
            ? [
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: product.categorie,
                  item: `${SITE_URL}/c/${categorySlug}`,
                },
              ]
            : []),
          {
            '@type': 'ListItem',
            position: categorySlug ? 4 : 3,
            name: product.nom,
            item: seoUrl,
          },
        ],
      },
    ],
  };

  // ============================================================
  // AJOUT AU PANIER
  // ============================================================
  const addToCart = () => {
    const configKey = `${product.id}-${size.id}-${finish.id}-${qtyOpt.q}`;
    const savedCart = localStorage.getItem('cart');
    let cart = savedCart ? JSON.parse(savedCart) : [];

    const existing = cart.find((item) => item.id === configKey);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: configKey,
        productId: product.id,
        name: `${product.nom} — ${size.label}${
          size.dim ? ` (${size.dim})` : ''
        } / ${finish.label} × ${qtyOpt.q}`,
        price: Number(totalPrice.toFixed(2)),
        unitPrice: Number(unitPrice.toFixed(2)),
        image: product.image_url || '/placeholder-product.jpg',
        quantity: 1,
        categorie: product.categorie,
        config: {
          sizeId: size.id,
          sizeLabel: size.label,
          sizeDim: size.dim,
          finishId: finish.id,
          finishLabel: finish.label,
          productQuantity: qtyOpt.q,
        },
      });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cart:updated'));

    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  // ============================================================
  // RENDU
  // ============================================================
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#081b38] font-['Montserrat'] pb-20">

      {/* ✅ Phase 4 : balises SEO dynamiques */}
      <SEO
        title={seoTitle}
        description={seoDescription}
        url={seoUrl}
        type="product"
        image={product.image_url || undefined}
        jsonLd={jsonLd}
      />

      {/* Header simplifié */}
      <header className="sticky top-0 z-50 bg-white border-b border-[#e5e7eb] shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-12 flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <span className="font-['Playfair_Display'] text-xl font-bold text-[#0D3B8E]">
              Ulysse <span className="text-[#F5B233]">DeZign</span>
            </span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link
              to="/catalogue"
              className="text-sm font-semibold text-[#0D3B8E] hover:text-[#F5B233] transition-colors"
            >
              Catalogue
            </Link>
            <Link
              to="/panier"
              className="text-[#0D3B8E] hover:text-[#F5B233]"
            >
              <span className="material-symbols-outlined text-2xl">
                shopping_cart
              </span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Breadcrumb */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-12 pt-6">
        <nav
          aria-label="Fil d'Ariane"
          className="flex items-center gap-2 text-xs text-[#43474f] overflow-x-auto no-scrollbar pb-1"
        >
          <Link to="/" className="hover:text-[#F5B233] shrink-0">
            Accueil
          </Link>
          <span className="material-symbols-outlined text-sm shrink-0">
            chevron_right
          </span>
          <Link to="/catalogue" className="hover:text-[#F5B233] shrink-0">
            Catalogue
          </Link>
          {product.categorie && categorySlug && (
            <>
              <span className="material-symbols-outlined text-sm shrink-0">
                chevron_right
              </span>
              <Link
                to={`/c/${categorySlug}`}
                className="hover:text-[#F5B233] shrink-0"
              >
                {product.categorie}
              </Link>
            </>
          )}
          <span className="material-symbols-outlined text-sm shrink-0">
            chevron_right
          </span>
          <span className="text-[#0D3B8E] font-semibold truncate">
            {product.nom}
          </span>
        </nav>
      </div>

      {/* Contenu principal */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-12 mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">

          {/* Image */}
          <div className="relative">
            <div className="relative aspect-square rounded-3xl overflow-hidden bg-white border border-[#e5e7eb] shadow-[0_10px_40px_-15px_rgba(13,59,142,0.15)]">
              <img
                src={product.image_url || '/placeholder-product.jpg'}
                alt={product.nom}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = '/placeholder-product.jpg';
                }}
              />
              {product.featured && (
                <span className="absolute top-4 left-4 bg-[#F5B233] text-[#061A45] text-[10px] uppercase tracking-widest font-extrabold px-3 py-1.5 rounded-full shadow">
                  ★ Coup de cœur
                </span>
              )}
              {product.stock === 0 && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <span className="bg-white text-[#061A45] px-6 py-2 rounded-full font-bold">
                    Indisponible
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Configurateur */}
          <div>
            {product.categorie && (
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#F5B233] font-bold">
                {product.categorie}
              </span>
            )}
            <h1 className="font-['Playfair_Display'] text-3xl sm:text-4xl font-bold text-[#0D3B8E] mt-2 mb-4">
              {product.nom}
            </h1>

            {product.description && (
              <p className="text-[#43474f] mb-6 leading-relaxed">
                {product.description}
              </p>
            )}

            {/* Sticker spécial : redirection vers StickerOrderForm */}
            {isSticker ? (
              <div className="p-6 rounded-2xl bg-[#061A45] text-white mb-6">
                <div className="flex items-start gap-3 mb-4">
                  <span className="material-symbols-outlined text-[#F5B233] text-3xl">
                    palette
                  </span>
                  <div>
                    <h3 className="font-['Playfair_Display'] text-xl font-bold mb-1">
                      Stickers 100 % personnalisables
                    </h3>
                    <p className="text-blue-100/80 text-sm">
                      Importez votre visuel, choisissez la découpe et la
                      finition — on s'occupe du reste.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowStickerForm(true)}
                  className="w-full bg-[#F5B233] text-[#061A45] px-6 py-3 rounded-full font-bold hover:bg-[#FFCA57] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined">
                    add_photo_alternate
                  </span>
                  Configurer mon sticker
                </button>
              </div>
            ) : (
              <>
                {/* Taille */}
                <div className="mb-5">
                  <label className="block text-xs uppercase tracking-widest text-[#43474f] font-bold mb-2">
                    Format
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {cfg.sizes.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setSizeId(s.id)}
                        className={`px-4 py-2 rounded-full text-sm font-semibold transition-all border ${
                          sizeId === s.id
                            ? 'bg-[#0D3B8E] text-white border-[#0D3B8E]'
                            : 'bg-white text-[#43474f] border-[#e5e7eb] hover:border-[#F5B233]'
                        }`}
                      >
                        {s.label}
                        {s.dim && (
                          <span className="ml-1 text-[10px] opacity-70">
                            ({s.dim})
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Finition */}
                <div className="mb-5">
                  <label className="block text-xs uppercase tracking-widest text-[#43474f] font-bold mb-2">
                    Finition
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {cfg.finishes.map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setFinishId(f.id)}
                        className={`px-4 py-2 rounded-full text-sm font-semibold transition-all border ${
                          finishId === f.id
                            ? 'bg-[#0D3B8E] text-white border-[#0D3B8E]'
                            : 'bg-white text-[#43474f] border-[#e5e7eb] hover:border-[#F5B233]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quantité */}
                <div className="mb-6">
                  <label className="block text-xs uppercase tracking-widest text-[#43474f] font-bold mb-2">
                    Quantité
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {cfg.quantities.map((q) => (
                      <button
                        key={q.q}
                        onClick={() => setQuantity(q.q)}
                        className={`px-4 py-2 rounded-full text-sm font-semibold transition-all border ${
                          quantity === q.q
                            ? 'bg-[#0D3B8E] text-white border-[#0D3B8E]'
                            : 'bg-white text-[#43474f] border-[#e5e7eb] hover:border-[#F5B233]'
                        }`}
                      >
                        {q.q} ex.
                      </button>
                    ))}
                  </div>
                </div>

                {/* Récap prix */}
                <div className="p-5 rounded-2xl bg-white border border-[#e5e7eb] shadow-[0_2px_12px_rgba(0,0,0,0.04)] mb-5">
                  <div className="flex justify-between items-baseline mb-2">
                    <span className="text-sm text-[#43474f]">
                      Prix unitaire
                    </span>
                    <span className="font-semibold text-[#0D3B8E]">
                      {price(unitPrice)} DT
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline mb-3 pb-3 border-b border-[#e5e7eb]">
                    <span className="text-sm text-[#43474f]">Quantité</span>
                    <span className="font-semibold text-[#0D3B8E]">
                      × {qtyOpt.q}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm font-bold text-[#061A45] uppercase tracking-wider">
                      Total
                    </span>
                    <span className="font-['Playfair_Display'] text-3xl font-bold text-[#0D3B8E]">
                      {price(totalPrice)} DT
                    </span>
                  </div>
                </div>
              </>
            )}

            {/* CTA */}
            {!isSticker && (
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={addToCart}
                  disabled={product.stock === 0}
                  className="flex-1 bg-[#0D3B8E] text-white px-6 py-4 rounded-full font-bold hover:bg-[#061A45] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_10px_30px_-8px_rgba(13,59,142,0.5)]"
                >
                  <span className="material-symbols-outlined">
                    add_shopping_cart
                  </span>
                  {addedFeedback ? '✓ Ajouté au panier' : 'Ajouter au panier'}
                </button>
                <Link
                  to="/devis"
                  className="flex-1 border-2 border-[#F5B233] text-[#0D3B8E] px-6 py-4 rounded-full font-bold hover:bg-[#F5B233] transition-colors text-center"
                >
                  Demander un devis
                </Link>
              </div>
            )}

            {/* Réassurance */}
            <div className="mt-6 pt-6 border-t border-[#e5e7eb] flex flex-wrap gap-x-6 gap-y-3 text-xs text-[#43474f]">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#F5B233]">
                  local_shipping
                </span>
                Livraison 24-48h
              </span>
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#F5B233]">
                  verified
                </span>
                Qualité premium
              </span>
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#F5B233]">
                  support_agent
                </span>
                Support dédié
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Produits associés */}
      {related.length > 0 && (
        <section className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-12 mt-16">
          <h2 className="font-['Playfair_Display'] text-2xl font-bold text-[#0D3B8E] mb-6">
            Vous aimerez aussi
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {related.map((p) => (
              // ✅ Phase 4 : lien via getProductUrl (slug)
              <Link
                key={p.id}
                to={getProductUrl(p)}
                className="group bg-white rounded-2xl border border-[#e5e7eb] hover:border-[#F5B233] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl overflow-hidden"
              >
                <div className="aspect-square overflow-hidden bg-[#F8FAFC]">
                  <img
                    src={p.image_url || '/placeholder-product.jpg'}
                    alt={p.nom}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.src = '/placeholder-product.jpg';
                    }}
                  />
                </div>
                <div className="p-3">
                  <h3 className="font-['Playfair_Display'] text-sm text-[#0D3B8E] font-semibold line-clamp-1 mb-1">
                    {p.nom}
                  </h3>
                  <span className="font-bold text-[#0D3B8E]">
                    {p.prix !== undefined ? `${p.prix} DT` : 'Sur devis'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Sticker form */}
      {showStickerForm && (
        <StickerOrderForm
          product={product}
          onClose={() => setShowStickerForm(false)}
          onAddToCart={(item) => {
            const savedCart = localStorage.getItem('cart');
            let cart = savedCart ? JSON.parse(savedCart) : [];
            cart.push(item);
            localStorage.setItem('cart', JSON.stringify(cart));
            window.dispatchEvent(new Event('cart:updated'));
            setShowStickerForm(false);
            navigate('/panier');
          }}
        />
      )}

      <style>{`
        .line-clamp-1 { display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default ProductDetail;