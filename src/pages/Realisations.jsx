// src/pages/Realisations.jsx
import { Link } from 'react-router-dom';
import PublicHeader from '../components/layout/PublicHeader';
import PublicFooter from '../components/layout/PublicFooter';
import LuxuryMasonryGallery from '../components/portfolio/LuxuryMasonryGallery';
import SEO from '../components/SEO';
import { SITE_URL } from '../utils/siteConfig';

const Realisations = () => {
  const seoUrl = `${SITE_URL}/realisations`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${seoUrl}#page`,
        name: 'Nos réalisations — Ulysse DeZign',
        description:
          "Portfolio d'Ulysse DeZign : projets d'impression, signalétique, stickers et identité visuelle réalisés en Tunisie.",
        url: seoUrl,
        isPartOf: {
          '@type': 'WebSite',
          '@id': `${SITE_URL}/#website`,
          name: 'Ulysse DeZign',
          url: SITE_URL,
        },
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
            name: 'Réalisations',
            item: seoUrl,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#081b38] font-['Montserrat']">
      <SEO
        title="Nos réalisations — Ulysse DeZign"
        description="Portfolio d'Ulysse DeZign : projets d'impression, signalétique, stickers et identité visuelle réalisés en Tunisie."
        url={seoUrl}
        jsonLd={jsonLd}
      />

      <PublicHeader />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#061A45] via-[#0D3B8E] to-[#1349A8] text-white py-16 md:py-20 px-4 sm:px-6 md:px-12">
        <div className="absolute top-[-20%] left-[-10%] w-[400px] h-[400px] bg-[#F5B233]/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[400px] h-[400px] bg-[#3B76E0]/30 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-[1400px] mx-auto text-center relative z-10">
          <span className="inline-flex items-center gap-2 border border-[#F5B233]/50 bg-[#061A45]/60 backdrop-blur-md px-4 py-1.5 rounded-full mb-4">
            <span className="w-2 h-2 rounded-full bg-[#F5B233] animate-pulse" />
            <span className="text-xs uppercase tracking-[0.2em] text-[#F5B233] font-bold">
              Portfolio
            </span>
          </span>
          <h1 className="font-['Playfair_Display'] text-3xl sm:text-4xl md:text-5xl font-bold mb-3">
            Nos réalisations
          </h1>
          <p className="text-blue-100/80 max-w-2xl mx-auto">
            Une sélection de projets qui illustrent notre savoir-faire — de la papeterie fine
            aux installations grand format.
          </p>
        </div>
      </section>

      {/* Galerie */}
      <LuxuryMasonryGallery />

      {/* CTA */}
      <section className="px-4 sm:px-6 md:px-12 py-16">
        <div className="max-w-[900px] mx-auto text-center">
          <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl font-bold text-[#0D3B8E] mb-3">
            Un projet en tête ?
          </h2>
          <p className="text-[#43474f] mb-6">
            Parlons-en — notre équipe vous accompagne de la conception à la livraison.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/devis"
              className="bg-[#F5B233] text-[#061A45] px-6 py-3 rounded-full font-bold hover:bg-[#FFCA57] transition-colors shadow-[0_10px_30px_-8px_rgba(245,178,51,0.6)]"
            >
              Demander un devis
            </Link>
            <Link
              to="/contact"
              className="border-2 border-[#F5B233] text-[#0D3B8E] px-6 py-3 rounded-full font-semibold hover:bg-[#F5B233] transition-colors"
            >
              Nous contacter
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default Realisations;