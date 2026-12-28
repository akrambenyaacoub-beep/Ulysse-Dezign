// src/pages/APropos.jsx
import { Link } from 'react-router-dom';
import PublicHeader from '../components/layout/PublicHeader';
import PublicFooter from '../components/layout/PublicFooter';
import SEO from '../components/SEO';
import { SITE_URL } from '../utils/siteConfig';

const VALUES = [
  {
    icon: 'workspace_premium',
    title: 'Artisanat & précision',
    description:
      "Chaque projet est traité comme une pièce unique, avec l'exigence d'un atelier haut de gamme.",
  },
  {
    icon: 'science',
    title: 'Innovation technique',
    description:
      "Découpe laser, impression UV, sublimation — nous investissons dans les meilleures technologies.",
  },
  {
    icon: 'eco',
    title: 'Durabilité',
    description:
      "Encres écologiques, papiers certifiés, matériaux recyclables : l'excellence sans compromis.",
  },
  {
    icon: 'support_agent',
    title: 'Service dédié',
    description:
      "Un interlocuteur unique, disponible, qui connaît votre projet de bout en bout.",
  },
];

const STATS = [
  { value: '10+', label: "années d'expérience" },
  { value: '500+', label: 'clients accompagnés' },
  { value: '2 000+', label: 'projets livrés' },
  { value: '24h', label: 'délai express' },
];

const APropos = () => {
  const seoUrl = `${SITE_URL}/a-propos`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
        '@id': `${seoUrl}#page`,
        name: "À propos d'Ulysse DeZign",
        description:
          "Découvrez l'histoire d'Ulysse DeZign, imprimerie premium née à Djerba en 2015. Artisanat, précision et finitions haut de gamme.",
        url: seoUrl,
        mainEntity: {
          '@type': 'LocalBusiness',
          '@id': `${SITE_URL}/#organization`,
          name: 'Ulysse DeZign',
          foundingDate: '2015',
          foundingLocation: {
            '@type': 'Place',
            name: 'Djerba, Tunisie',
          },
          description:
            "Imprimerie premium : papeterie, signalétique, stickers, impression grand format.",
          telephone: '+216 99 477 391',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Djerba',
            addressCountry: 'TN',
          },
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
            name: 'À propos',
            item: seoUrl,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#081b38] font-['Montserrat']">
      <SEO
        title="À propos — Ulysse DeZign"
        description="Découvrez l'histoire d'Ulysse DeZign, imprimerie premium née à Djerba en 2015. Artisanat, précision et finitions haut de gamme."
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
              Notre histoire
            </span>
          </span>
          <h1 className="font-['Playfair_Display'] text-3xl sm:text-4xl md:text-5xl font-bold mb-3">
            À propos d'Ulysse DeZign
          </h1>
          <p className="text-blue-100/80 max-w-2xl mx-auto">
            Une imprimerie pas comme les autres — née à Djerba, tournée vers l'excellence.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="px-4 sm:px-6 md:px-12 py-16">
        <div className="max-w-[1000px] mx-auto grid grid-cols-1 md:grid-cols-5 gap-8 items-center">
          <div className="md:col-span-2 relative">
            <div className="aspect-square rounded-3xl bg-gradient-to-br from-[#0D3B8E] to-[#061A45] flex items-center justify-center relative overflow-hidden">
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 30% 30%, #F5B233, transparent 60%)',
                }}
              />
              <span className="font-['Playfair_Display'] text-7xl font-bold text-[#F5B233] relative z-10">
                U
              </span>
            </div>
          </div>
          <div className="md:col-span-3">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#F5B233] font-bold mb-2">
              Depuis 2015
            </p>
            <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl font-bold text-[#0D3B8E] mb-4">
              Une imprimerie née d'une passion
            </h2>
            <p className="text-[#43474f] leading-relaxed mb-4">
              Ulysse DeZign est née à Djerba de l'envie d'offrir aux entreprises
              tunisiennes un niveau de finition habituellement réservé aux grandes
              capitales européennes. Découpe laser, dorure à chaud, papiers nobles
              — nous avons bâti un atelier qui réunit les techniques les plus
              exigeantes.
            </p>
            <p className="text-[#43474f] leading-relaxed">
              Aujourd'hui, plus de 500 clients — restaurants, hôtels, marques
              indépendantes, institutions — nous font confiance pour donner corps
              à leur identité. Notre mission reste la même : sublimer votre image,
              un projet à la fois.
            </p>
          </div>
        </div>
      </section>

      {/* Valeurs */}
      <section className="px-4 sm:px-6 md:px-12 py-16 bg-white">
        <div className="max-w-[1400px] mx-auto">
          <div className="text-center mb-12">
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#F5B233] font-bold mb-3">
              Nos valeurs
            </p>
            <h2 className="font-['Playfair_Display'] text-3xl sm:text-4xl font-bold text-[#0D3B8E]">
              Ce qui nous anime
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((v, i) => (
              <div
                key={i}
                className="group p-6 rounded-2xl border border-[#e5e7eb] hover:border-[#F5B233] hover:shadow-[0_15px_40px_-15px_rgba(245,178,51,0.4)] transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-12 h-12 rounded-full bg-[#F5B233]/15 flex items-center justify-center mb-4 group-hover:bg-[#F5B233]/25 transition-colors">
                  <span className="material-symbols-outlined text-[#0D3B8E] text-2xl">
                    {v.icon}
                  </span>
                </div>
                <h3 className="font-['Playfair_Display'] text-lg font-bold text-[#0D3B8E] mb-2">
                  {v.title}
                </h3>
                <p className="text-sm text-[#43474f] leading-relaxed">
                  {v.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="px-4 sm:px-6 md:px-12 py-16 bg-[#061A45] text-white">
        <div className="max-w-[1400px] mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map((s, i) => (
              <div key={i} className="text-center">
                <p className="font-['Playfair_Display'] text-4xl sm:text-5xl font-bold text-[#F5B233] mb-2">
                  {s.value}
                </p>
                <p className="text-xs sm:text-sm text-blue-100/70 uppercase tracking-wider">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 sm:px-6 md:px-12 py-16">
        <div className="max-w-[900px] mx-auto text-center">
          <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl font-bold text-[#0D3B8E] mb-3">
            Envie de collaborer ?
          </h2>
          <p className="text-[#43474f] mb-6">
            Nous serions ravis de découvrir votre projet et de vous accompagner.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/contact"
              className="bg-[#F5B233] text-[#061A45] px-6 py-3 rounded-full font-bold hover:bg-[#FFCA57] transition-colors shadow-[0_10px_30px_-8px_rgba(245,178,51,0.6)]"
            >
              Nous contacter
            </Link>
            <Link
              to="/catalogue"
              className="border-2 border-[#F5B233] text-[#0D3B8E] px-6 py-3 rounded-full font-semibold hover:bg-[#F5B233] transition-colors"
            >
              Découvrir la boutique
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default APropos;