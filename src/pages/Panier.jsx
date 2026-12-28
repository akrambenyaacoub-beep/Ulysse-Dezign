// src/pages/Panier.jsx
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const WHATSAPP_NUMBER = '21699477391';

const Panier = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);

  // =====================================================
  // CHARGEMENT DU PANIER + ÉCOUTE DES MISES À JOUR
  // =====================================================
  useEffect(() => {
    const loadCart = () => {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        try {
          const cart = JSON.parse(savedCart);
          setCartItems(cart);
        } catch (e) {
          console.error('Panier illisible:', e);
          setCartItems([]);
        }
      } else {
        setCartItems([]);
      }
    };

    loadCart();
    window.addEventListener('cart:updated', loadCart);
    window.addEventListener('storage', loadCart);
    return () => {
      window.removeEventListener('cart:updated', loadCart);
      window.removeEventListener('storage', loadCart);
    };
  }, []);

  // =====================================================
  // PERSISTANCE + NOTIFICATION
  // =====================================================
  const persistCart = (updated) => {
    localStorage.setItem('cart', JSON.stringify(updated));
    setCartItems(updated);
    window.dispatchEvent(new Event('cart:updated'));
  };

  const updateQuantity = (id, change) => {
    const updated = cartItems.map((item) => {
      if (item.id === id) {
        const newQty = Math.max(1, (item.quantity || 1) + change);
        return { ...item, quantity: newQty };
      }
      return item;
    });
    persistCart(updated);
  };

  const removeItem = (id) => {
    const updated = cartItems.filter((item) => item.id !== id);
    persistCart(updated);
  };

  const clearCart = () => {
    if (!confirm('Vider complètement le panier ?')) return;
    persistCart([]);
  };

  // =====================================================
  // CALCULS
  // =====================================================
  const sousTotal = cartItems.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (item.quantity || 1),
    0
  );
  const totalArticles = cartItems.reduce(
    (sum, item) => sum + (item.quantity || 1),
    0
  );

  // =====================================================
  // FALLBACK WHATSAPP (commande rapide)
  // =====================================================
  const sendWhatsAppOrder = () => {
    const lines = cartItems.map((item) => {
      const lineTotal = ((Number(item.price) || 0) * (item.quantity || 1)).toFixed(2);
      const detail =
        item.config?.productQuantity
          ? ` _(${item.config.sizeLabel || ''}${item.config.sizeDim ? ` ${item.config.sizeDim}` : ''} / ${item.config.finishLabel || ''} × ${item.config.productQuantity})_`
          : '';
      return `• ${item.quantity}× ${item.name}${detail} — ${lineTotal} DT`;
    });

    const message = [
      `🛒 *Nouvelle commande — Ulysse DeZign*`,
      `━━━━━━━━━━━━━━━━━━━━━`,
      ``,
      ...lines,
      ``,
      `💰 *Total : ${sousTotal.toFixed(2)} DT*`,
      ``,
      `_Commande envoyée depuis la boutique en ligne._`,
    ].join('\n');

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      '_blank'
    );
  };

  // =====================================================
  // ÉCRAN PANIER VIDE
  // =====================================================
  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#081b38] font-['Montserrat'] flex items-center justify-center px-4 py-20">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 rounded-full bg-[#0D3B8E]/10 flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-5xl text-[#0D3B8E]">
              shopping_cart
            </span>
          </div>
          <h1 className="font-['Playfair_Display'] text-3xl font-bold text-[#0D3B8E] mb-3">
            Votre panier est vide
          </h1>
          <p className="text-[#43474f] mb-8 leading-relaxed">
            Découvrez notre collection de produits premium et trouvez l'inspiration pour votre marque.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/catalogue"
              className="bg-[#0D3B8E] text-white px-6 py-3 rounded-full font-semibold hover:bg-[#061A45] transition-colors inline-flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-base">storefront</span>
              Explorer la boutique
            </Link>
            <Link
              to="/devis"
              className="border-2 border-[#F5B233] text-[#0D3B8E] px-6 py-3 rounded-full font-semibold hover:bg-[#F5B233] transition-colors"
            >
              Demander un devis
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // =====================================================
  // RENDU PRINCIPAL
  // =====================================================
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#081b38] font-['Montserrat'] pb-20">

      {/* HEADER SIMPLIFIÉ */}
      <header className="sticky top-0 z-50 bg-white border-b border-[#e5e7eb] shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-12 flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <span className="font-['Playfair_Display'] text-xl font-bold text-[#0D3B8E]">
              Ulysse <span className="text-[#F5B233]">DeZign</span>
            </span>
          </Link>
          <Link
            to="/catalogue"
            className="text-sm font-semibold text-[#0D3B8E] hover:text-[#F5B233] transition-colors flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            Continuer mes achats
          </Link>
        </div>
      </header>

      {/* CONTENU */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-12 pt-8">

        {/* Titre */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#F5B233] font-bold">
              Étape 1 sur 3
            </span>
            <h1 className="font-['Playfair_Display'] text-3xl sm:text-4xl font-bold text-[#0D3B8E] mt-1">
              Mon panier
            </h1>
            <p className="text-sm text-[#43474f] mt-1">
              {totalArticles} article{totalArticles > 1 ? 's' : ''} dans votre panier
            </p>
          </div>
          <button
            onClick={clearCart}
            className="text-xs text-[#43474f] hover:text-red-600 transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-base">delete_sweep</span>
            Vider le panier
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ============================================================
              LISTE DES ARTICLES
          ============================================================ */}
          <div className="lg:col-span-2 space-y-3">
            {cartItems.map((item) => {
              const lineTotal = ((Number(item.price) || 0) * (item.quantity || 1)).toFixed(2);
              const hasConfig =
                item.config &&
                (item.config.sizeLabel || item.config.finishLabel || item.config.productQuantity);

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-[#e5e7eb] p-4 hover:border-[#F5B233] transition-colors"
                >
                  <div className="flex gap-4">

                    {/* Image */}
                    <Link
                      to={item.productId ? `/p/${item.productId}` : '/catalogue'}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-[#F8FAFC] shrink-0 block"
                    >
                      <img
                        src={item.image || '/placeholder-product.jpg'}
                        alt={item.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        onError={(e) => { e.target.src = '/placeholder-product.jpg'; }}
                      />
                    </Link>

                    {/* Infos */}
                    <div className="flex-1 min-w-0">
                      <Link
                        to={item.productId ? `/p/${item.productId}` : '/catalogue'}
                        className="font-['Playfair_Display'] text-base sm:text-lg text-[#0D3B8E] font-semibold leading-tight line-clamp-2 hover:text-[#F5B233] transition-colors"
                      >
                        {item.name}
                      </Link>

                      {/* Détail de la configuration (si produit configuré) */}
                      {hasConfig && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {item.config.sizeLabel && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F8FAFC] border border-[#e5e7eb] text-[#43474f] font-semibold">
                              {item.config.sizeLabel}
                              {item.config.sizeDim && ` · ${item.config.sizeDim}`}
                            </span>
                          )}
                          {item.config.finishLabel && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F8FAFC] border border-[#e5e7eb] text-[#43474f] font-semibold">
                              {item.config.finishLabel}
                            </span>
                          )}
                          {item.config.productQuantity && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F5B233]/15 border border-[#F5B233]/40 text-[#0D3B8E] font-semibold">
                              {item.config.productQuantity} ex. / lot
                            </span>
                          )}
                        </div>
                      )}

                      {/* Prix unitaire */}
                      <div className="mt-2 text-sm text-[#43474f]">
                        {(Number(item.price) || 0).toFixed(2)} DT
                        {hasConfig && item.config?.productQuantity && (
                          <span className="text-xs text-[#43474f]/70 ml-1">
                            / lot
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quantité + Total + Supprimer */}
                    <div className="flex flex-col items-end justify-between gap-2 shrink-0">
                      {/* Contrôles quantité */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          disabled={item.quantity <= 1}
                          className="w-8 h-8 rounded-full border border-[#e5e7eb] hover:border-[#F5B233] hover:bg-[#F5B233]/10 text-[#0D3B8E] font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
                          aria-label="Diminuer"
                        >
                          <span className="material-symbols-outlined text-base">remove</span>
                        </button>
                        <span className="w-8 text-center font-semibold text-[#0D3B8E]">
                          {item.quantity || 1}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-8 h-8 rounded-full border border-[#e5e7eb] hover:border-[#F5B233] hover:bg-[#F5B233]/10 text-[#0D3B8E] font-bold transition-colors flex items-center justify-center"
                          aria-label="Augmenter"
                        >
                          <span className="material-symbols-outlined text-base">add</span>
                        </button>
                      </div>

                      {/* Total ligne */}
                      <span className="font-['Playfair_Display'] text-lg font-bold text-[#0D3B8E] whitespace-nowrap">
                        {lineTotal} DT
                      </span>

                      {/* Supprimer */}
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-[11px] text-red-500 hover:text-red-700 transition-colors inline-flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                        Retirer
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ============================================================
              RÉCAPITULATIF
          ============================================================ */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-[#e5e7eb] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)] sticky top-24">
              <h2 className="font-['Playfair_Display'] text-xl font-bold text-[#0D3B8E] mb-4">
                Récapitulatif
              </h2>

              {/* Détail */}
              <div className="space-y-2.5 pb-4 border-b border-[#e5e7eb]">
                <div className="flex justify-between text-sm">
                  <span className="text-[#43474f]">
                    Sous-total ({totalArticles} article{totalArticles > 1 ? 's' : ''})
                  </span>
                  <span className="font-semibold text-[#0D3B8E]">
                    {sousTotal.toFixed(2)} DT
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#43474f]">Livraison</span>
                  <span className="text-[#43474f] italic text-xs">À définir</span>
                </div>
              </div>

              {/* Total */}
              <div className="flex justify-between items-baseline py-4">
                <span className="text-sm uppercase tracking-wider font-bold text-[#061A45]">
                  Total
                </span>
                <span className="font-['Playfair_Display'] text-3xl font-bold text-[#0D3B8E]">
                  {sousTotal.toFixed(2)} DT
                </span>
              </div>

              {/* CTA principal : Passer commande */}
              <button
                onClick={() => navigate('/commande')}
                className="w-full bg-[#F5B233] text-[#061A45] px-6 py-4 rounded-full font-bold hover:bg-[#FFCA57] transition-all duration-300 inline-flex items-center justify-center gap-2 shadow-[0_10px_30px_-8px_rgba(245,178,51,0.6)] hover:shadow-[0_15px_40px_-8px_rgba(245,178,51,0.8)] hover:-translate-y-0.5 mb-3"
              >
                <span className="material-symbols-outlined">check_circle</span>
                Passer commande
              </button>

              {/* CTA secondaire : WhatsApp */}
              <button
                onClick={sendWhatsAppOrder}
                className="w-full bg-[#25D366] text-white px-6 py-3 rounded-full font-semibold hover:bg-[#1FB856] transition-colors inline-flex items-center justify-center gap-2 text-sm"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                Commander par WhatsApp
              </button>

              {/* Info */}
              <p className="text-[11px] text-center text-[#43474f] mt-4 leading-relaxed">
                Vous préférez finaliser par téléphone ?{' '}
                <a href="tel:+21699477391" className="font-semibold text-[#0D3B8E] hover:underline">
                  +216 99 477 391
                </a>
              </p>

              {/* Lien continuer */}
              <Link
                to="/catalogue"
                className="block text-center mt-4 text-sm text-[#0D3B8E] hover:text-[#F5B233] transition-colors font-semibold"
              >
                ← Continuer mes achats
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      `}</style>
    </div>
  );
};

export default Panier;