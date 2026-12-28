// src/pages/PlaceholderPage.jsx
import { Link } from 'react-router-dom';

const PlaceholderPage = ({
  title = 'Page en construction',
  description = 'Cette page sera disponible très bientôt.',
  icon = 'construction',
  backTo = '/',
  backLabel = 'Retour à la boutique',
}) => (
  <div className="min-h-screen bg-[#F8FAFC] text-[#081b38] font-['Montserrat'] flex items-center justify-center px-4 py-20">
    <div className="max-w-lg text-center">
      <span className="material-symbols-outlined text-7xl text-[#0D3B8E]/40 mb-6">{icon}</span>
      <h1 className="font-['Playfair_Display'] text-3xl sm:text-4xl font-bold text-[#0D3B8E] mb-3">
        {title}
      </h1>
      <p className="text-[#43474f] mb-8 leading-relaxed">{description}</p>
      <Link
        to={backTo}
        className="inline-flex items-center gap-2 bg-[#0D3B8E] text-white px-6 py-3 rounded-full font-semibold hover:bg-[#061A45] transition-colors"
      >
        <span className="material-symbols-outlined">arrow_back</span>
        {backLabel}
      </Link>
    </div>
  </div>
);

export default PlaceholderPage;