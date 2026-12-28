// src/components/layout/PublicHeader.jsx
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const NAV_ITEMS = [
  { to: '/', label: 'Boutique' },
  { to: '/services', label: 'Services' },
  { to: '/realisations', label: 'Réalisations' },
  { to: '/a-propos', label: 'À propos' },
  { to: '/contact', label: 'Contact' },
  { to: '/faq', label: 'FAQ' },
];

const PublicHeader = () => {
  const { profile, loading: authLoading } = useAuth();
  const location = useLocation();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const loadCart = () => {
      const saved = localStorage.getItem('cart');
      if (saved) {
        try {
          const cart = JSON.parse(saved);
          setCartCount(cart.reduce((t, i) => t + (i.quantity || 1), 0));
        } catch {
          setCartCount(0);
        }
      } else setCartCount(0);
    };
    loadCart();
    window.addEventListener('cart:updated', loadCart);
    return () => window.removeEventListener('cart:updated', loadCart);
  }, []);

  const isActive = (to) => {
    if (to === '/') {
      return (
        location.pathname === '/' ||
        location.pathname.startsWith('/catalogue') ||
        location.pathname.startsWith('/p/') ||
        location.pathname.startsWith('/c/')
      );
    }
    return location.pathname === to;
  };

  return (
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

          {/* Nav desktop */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`relative text-sm font-semibold transition-colors ${
                  isActive(item.to)
                    ? 'text-[#0D3B8E]'
                    : 'text-[#43474f] hover:text-[#0D3B8E]'
                }`}
              >
                {item.label}
                {isActive(item.to) && (
                  <span className="absolute -bottom-1 left-0 right-0 h-[2px] bg-[#F5B233] rounded-full" />
                )}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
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
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-[#F5B233] text-[#061A45] text-[10px] min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Nav mobile — scroll horizontal */}
        <nav className="md:hidden border-t border-[#e5e7eb] bg-[#F8FAFC]">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar px-4 sm:px-6 h-11">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive(item.to)
                    ? 'bg-[#0D3B8E] text-white'
                    : 'text-[#43474f] hover:bg-white hover:text-[#0D3B8E]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </header>
  );
};

export default PublicHeader;