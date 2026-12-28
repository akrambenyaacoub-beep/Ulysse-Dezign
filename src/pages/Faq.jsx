// src/pages/Faq.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import PublicHeader from '../components/layout/PublicHeader';
import PublicFooter from '../components/layout/PublicFooter';
import SEO from '../components/SEO';
import { SITE_URL } from '../utils/siteConfig';

const FAQ_ITEMS = [
  {
    q: 'Quels sont les délais de livraison ?',
    a: "Nous proposons une option express 24-48h pour la plupart des produits (stickers, cartes de visite, flyers). Pour les projets plus complexes (enseignes lumineuses, habillage de véhicule, gros volumes), comptez 5 à 10 jours ouvrés après validation de la maquette. Un délai précis vous est communiqué dans votre devis.",
  },
  {
    q: 'Quels modes de paiement acceptez-vous ?',
    a: "Virement bancaire, espèces (à l'atelier), et paiement par lien sécurisé envoyé par email. Pour les commandes en ligne, notre équipe vous contacte après validation pour finaliser le règlement (acompte de 50 % à la commande, solde à la livraison pour les nouveaux clients).",
  },
  {
    q: 'Quels formats de fichiers acceptez-vous ?',
    a: "Nous travaillons idéalement avec des fichiers vectoriels : PDF, AI (Illustrator), EPS, SVG. Pour les images, privilégiez un PNG ou JPG à haute résolution (300 DPI minimum à taille réelle). Les fichiers PSD sont acceptés si les calques sont conservés.",
  },
  {
    q: 'Y a-t-il une quantité minimum ?',
    a: "Les quantités minimales varient selon les produits : 50 exemplaires pour les cartes de visite et stickers, 10 pour les impressions grand format. La boutique en ligne affiche les paliers disponibles sur chaque fiche produit.",
  },
  {
    q: 'Livrez-vous partout en Tunisie ?',
    a: "Oui, nous livrons sur tout le territoire tunisien via nos partenaires transporteurs. La livraison est gratuite pour les commandes supérieures à 500 DT. Pour Djerba et sa région, une remise en main propre est possible à l'atelier.",
  },
  {
    q: 'Comment demander un devis ?',
    a: "Rendez-vous sur /devis, décrivez votre projet en quelques lignes et joignez vos fichiers. Notre équipe vous répond sous 24h ouvrées avec un devis détaillé et sans engagement. Pour les demandes urgentes, privilégiez WhatsApp.",
  },
  {
    q: 'Puis-je retourner un produit ?',
    a: "Les produits étant personnalisés, ils ne sont ni repris ni échangés une fois la production lancée. En revanche, si un défaut de fabrication est constaté, nous refaisons la commande à nos frais. Vérifiez attentivement votre maquette avant validation — nous vous envoyons systématiquement un BAT (bon à tirer).",
  },
  {
    q: 'Proposez-vous des finitions spéciales ?',
    a: "Oui : dorure à chaud, vernis sélectif, découpe laser, gaufrage, papiers texturés, encres métallisées, découpe à la forme. Ces finitions sont disponibles sur devis — parlez-nous de votre idée.",
  },
];

const Faq = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const seoUrl = `${SITE_URL}/faq`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'FAQPage',
        '@id': `${seoUrl}#faq`,
        url: seoUrl,
        mainEntity: FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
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
            name: 'FAQ',
            item: seoUrl,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#081b38] font-['Montserrat']">
      <SEO
        title="Questions fréquentes — Ulysse DeZign"
        description="Délais, formats de fichiers, paiement, livraison, quantités minimum : toutes les réponses à vos questions avant de commander."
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
              On vous répond
            </span>
          </span>
          <h1 className="font-['Playfair_Display'] text-3xl sm:text-4xl md:text-5xl font-bold mb-3">
            Questions fréquentes
          </h1>
          <p className="text-blue-100/80 max-w-2xl mx-auto">
            Délais, formats, paiement, livraison — tout ce qu'il faut savoir avant
            de commander.
          </p>
        </div>
      </section>

      {/* Accordéon */}
      <section className="px-4 sm:px-6 md:px-12 py-16">
        <div className="max-w-[900px] mx-auto space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className={`bg-white rounded-2xl border transition-all duration-300 ${
                  isOpen
                    ? 'border-[#F5B233] shadow-[0_10px_30px_-15px_rgba(245,178,51,0.4)]'
                    : 'border-[#e5e7eb] hover:border-[#F5B233]/50'
                }`}
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left"
                >
                  <span
                    className={`font-['Playfair_Display'] text-base sm:text-lg font-bold transition-colors ${
                      isOpen ? 'text-[#0D3B8E]' : 'text-[#061A45]'
                    }`}
                  >
                    {item.q}
                  </span>
                  <span
                    className={`material-symbols-outlined shrink-0 transition-all duration-300 ${
                      isOpen ? 'text-[#F5B233] rotate-180' : 'text-[#0D3B8E]'
                    }`}
                  >
                    expand_more
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 -mt-2">
                    <p className="text-sm text-[#43474f] leading-relaxed">
                      {item.a}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 sm:px-6 md:px-12 pb-16">
        <div className="max-w-[900px] mx-auto text-center p-8 bg-[#061A45] rounded-3xl text-white">
          <h2 className="font-['Playfair_Display'] text-2xl font-bold mb-3">
            Vous ne trouvez pas votre réponse ?
          </h2>
          <p className="text-blue-100/80 mb-6">
            Notre équipe vous répond personnellement — par message ou par téléphone.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/contact"
              className="bg-[#F5B233] text-[#061A45] px-6 py-3 rounded-full font-bold hover:bg-[#FFCA57] transition-colors"
            >
              Nous contacter
            </Link>
            <a
              href="https://wa.me/21699477391"
              target="_blank"
              rel="noopener noreferrer"
              className="border-2 border-[#F5B233] text-[#F5B233] px-6 py-3 rounded-full font-semibold hover:bg-[#F5B233] hover:text-[#061A45] transition-colors"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default Faq;