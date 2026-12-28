// src/components/layout/PublicFooter.jsx
import { Link } from 'react-router-dom';

const PublicFooter = () => (
  <footer className="bg-[#061A45] text-white border-t-2 border-[#F5B233]/30 px-4 sm:px-6 md:px-12 py-12 mt-16">
    <div className="max-w-[1400px] mx-auto">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-10">
        <div>
          <h3 className="font-['Playfair_Display'] text-2xl text-[#F5B233] font-bold mb-3">
            Ulysse DeZign
          </h3>
          <p className="text-sm text-white/50 italic mb-2">
            Plus qu'une imprimerie, une expérience.
          </p>
          <p className="text-xs text-white/30">Djerba, Tunisie</p>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-widest text-[#F5B233] font-bold mb-3">
            Boutique
          </h4>
          <ul className="space-y-2 text-sm text-white/60">
            <li><Link to="/catalogue" className="hover:text-[#F5B233] transition-colors">Tout le catalogue</Link></li>
            <li><Link to="/catalogue?cat=stickers" className="hover:text-[#F5B233] transition-colors">Stickers</Link></li>
            <li><Link to="/catalogue?cat=signaletique" className="hover:text-[#F5B233] transition-colors">Signalétique</Link></li>
            <li><Link to="/catalogue?cat=impression" className="hover:text-[#F5B233] transition-colors">Impression</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-widest text-[#F5B233] font-bold mb-3">
            Société
          </h4>
          <ul className="space-y-2 text-sm text-white/60">
            <li><Link to="/a-propos" className="hover:text-[#F5B233] transition-colors">À propos</Link></li>
            <li><Link to="/realisations" className="hover:text-[#F5B233] transition-colors">Réalisations</Link></li>
            <li><Link to="/services" className="hover:text-[#F5B233] transition-colors">Services</Link></li>
            <li><Link to="/accueil" className="hover:text-[#F5B233] transition-colors">Site vitrine</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-widest text-[#F5B233] font-bold mb-3">
            Aide
          </h4>
          <ul className="space-y-2 text-sm text-white/60">
            <li><Link to="/devis" className="hover:text-[#F5B233] transition-colors">Demander un devis</Link></li>
            <li><Link to="/faq" className="hover:text-[#F5B233] transition-colors">FAQ</Link></li>
            <li><Link to="/contact" className="hover:text-[#F5B233] transition-colors">Contact</Link></li>
            <li>
              <a href="https://wa.me/21699477391" target="_blank" rel="noopener noreferrer" className="hover:text-[#F5B233] transition-colors">
                WhatsApp
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-white/40">
        <p>© 2025 Ulysse DeZign. Tous droits réservés.</p>
        <p>Djerba, Tunisie • +216 99 477 391</p>
      </div>
    </div>
  </footer>
);

export default PublicFooter;