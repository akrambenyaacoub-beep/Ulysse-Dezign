// src/pages/Services.jsx
import { Link } from 'react-router-dom';
import PublicHeader from '../components/layout/PublicHeader';
import PublicFooter from '../components/layout/PublicFooter';
import SEO from '../components/SEO';
import { SITE_URL } from '../utils/siteConfig';

const SERVICES_LIST = [
  {
    id: '01',
    title: 'Conception graphique',
    subtitle: 'Identité & Design',
    description:
      'Création de logos, chartes graphiques et supports de communication sur-mesure pour affirmer votre image de marque.',
    icon: 'draw',
  },
  {
    id: '02',
    title: 'Création de contenus',
    subtitle: 'Digital & Print',
    description:
      'Élaboration de visuels percutants, rédaction web et gestion de vos réseaux sociaux pour engager votre audience.',
    icon: 'auto_awesome',
  },
  {
    id: '03',
    title: 'Pose de vinyle',
    subtitle: 'Habillage & Signalétique',
    description:
      'Application professionnelle de vinyles adhésifs sur véhicules, vitrines et murs intérieurs avec une finition parfaite.',
    icon: 'layers',
  },
  {
    id: '04',
    title: 'Installation façade',
    subtitle: 'Enseignes & Grand Format',
    description:
      "Conception et pose d'enseignes lumineuses, lettres découpées et habillages de façades pour une visibilité maximale.",
    icon: 'storefront',
  },
  {
    id: '05',
    title: 'Création plateforme',
    subtitle: 'Web & Landing Page',
    description:
      "Développement de sites vitrines, e-commerce et landing pages optimisées pour la conversion et l'expérience utilisateur.",
    icon: 'devices',
  },
];

const PROCESS_STEPS = [
  {
    step: 1,
    title: 'Consultation',
    subtitle: 'On vous écoute',
    description: 'Analyse de vos besoins et de votre univers.',
  },
  {
    step: 2,
    title: 'Conception',
    subtitle: 'On crée pour vous',
    description: 'Maquettes uniques et validées ensemble.',
  },
  {
    step: 3,
    title: 'Production',
    subtitle: 'On fabrique avec soin',
    description: 'Technologies avancées et finitions premium.',
  },
  {
    step: 4,
    title: 'Livraison',
    subtitle: 'On vous livre',
    description: 'Livraison rapide et installation si besoin.',
  },
];

const Services = () => {
  // ============================================================
  // SEO — Phase 4
  // ============================================================
  const seoUrl = `${SITE_URL}/services`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${seoUrl}#service`,
        name: 'Services Ulysse DeZign',
        serviceType: 'Imprimerie & Design',
        description:
          "Design graphique, pose de vinyle, installation de façade, création de plateforme web et production d'impression premium à Djerba, Tunisie.",
        url: seoUrl,
        areaServed: {
          '@type': 'Country',
          name: 'Tunisie',
        },
        provider: {
          '@type': 'LocalBusiness',
          '@id': `${SITE_URL}/#organization`,
          name: 'Ulysse DeZign',
          telephone: '+216 99 477 391',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Djerba',
            addressCountry: 'TN',
          },
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Services Ulysse DeZign',
          itemListElement: SERVICES_LIST.map((s) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: s.title,
              description: s.description,
            },
          })),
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
            name: 'Services',
            item: seoUrl,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#081b38] font-['Montserrat']">
      {/* ✅ Phase 4 : balises SEO dynamiques */}
      <SEO
        title="Nos services — Ulysse DeZign"
        description="Design graphique, pose de vinyle, installation de façade, création de plateforme web. Découvrez tous nos services d'imprimerie premium à Djerba, Tunisie."
        url={seoUrl}
        jsonLd={jsonLd}
      />

      <PublicHeader />

      {/* ============================================================
          HERO
      ============================================================ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#061A45] via-[#0D3B8E] to-[#1349A8] text-white py-16 md:py-20 px-4 sm:px-6 md:px-12">
        <div className="absolute top-[-20%] left-[-10%] w-[400px] h-[400px] bg-[#F5B233]/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[400px] h-[400px] bg-[#3B76E0]/30 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-[1400px] mx-auto text-center relative z-10">
          <span className="inline-flex items-center gap-2 border border-[#F5B233]/50 bg-[#061A45]/60 backdrop-blur-md px-4 py-1.5 rounded-full mb-4">
            <span className="w-2 h-2 rounded-full bg-[#F5B233] animate-pulse" />
            <span className="text-xs uppercase tracking-[0.2em] text-[#F5B233] font-bold">
              Notre savoir-faire
            </span>
          </span>
          <h1 className="font-['Playfair_Display'] text-3xl sm:text-4xl md:text-5xl font-bold mb-3">
            Nos services
          </h1>
          <p className="text-blue-100/80 max-w-2xl mx-auto">
            Cinq pôles d'expertise pour donner vie à votre marque — du design à la
            pose, en passant par la production.
          </p>
        </div>
      </section>

      {/* ============================================================
          GRILLE SERVICES
      ============================================================ */}
      <section className="px-4 sm:px-6 md:px-12 py-16">
        <div className="max-w-[1400px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {SERVICES_LIST.map((s) => (
              <div
                key={s.id}
                className="group relative bg-white rounded-2xl border border-[#e5e7eb] p-6 hover:border-[#F5B233] hover:shadow-[0_15px_40px_-15px_rgba(245,178,51,0.4)] transition-all duration-300 hover:-translate-y-1 overflow-hidden"
              >
                {/* Bande dorée en haut */}
                <span className="absolute top-0 left-0 right-0 h-1 bg-[#F5B233] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />

                <div className="flex items-start justify-between mb-4">
                  <span className="text-xs font-bold text-[#F5B233]">
                    {s.id}
                  </span>
                  <span className="material-symbols-outlined text-3xl text-[#0D3B8E]/50 group-hover:text-[#F5B233] transition-colors">
                    {s.icon}
                  </span>
                </div>

                <h3 className="font-['Playfair_Display'] text-lg sm:text-xl text-[#0D3B8E] font-bold mb-1.5 leading-tight">
                  {s.title}
                </h3>
                <p className="text-[10px] uppercase tracking-widest text-[#F5B233] font-bold mb-3">
                  {s.subtitle}
                </p>
                <p className="text-sm text-[#43474f] leading-relaxed">
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          PROCESSUS
      ============================================================ */}
      <section className="px-4 sm:px-6 md:px-12 py-16 bg-[#061A45] text-white">
        <div className="max-w-[1400px] mx-auto">
          <div className="text-center mb-12">
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#F5B233] font-bold mb-3">
              Notre processus
            </p>
            <h2 className="font-['Playfair_Display'] text-3xl sm:text-4xl font-bold">
              De l'idée à la livraison
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((step) => (
              <div key={step.step} className="relative">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-[#F5B233] text-[#061A45] flex items-center justify-center font-['Playfair_Display'] font-bold">
                    {step.step}
                  </div>
                  <div className="flex-1 h-px bg-gradient-to-r from-[#F5B233]/40 to-transparent" />
                </div>
                <p className="text-[10px] uppercase tracking-widest text-[#F5B233] font-bold mb-1">
                  {step.subtitle}
                </p>
                <h3 className="font-['Playfair_Display'] text-lg text-white font-bold mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-blue-100/70 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          CTA
      ============================================================ */}
      <section className="px-4 sm:px-6 md:px-12 py-16">
        <div className="max-w-[900px] mx-auto text-center">
          <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl font-bold text-[#0D3B8E] mb-3">
            Prêt à démarrer votre projet ?
          </h2>
          <p className="text-[#43474f] mb-6">
            Un devis clair, sans engagement, sous 24h ouvrées.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/devis"
              className="bg-[#F5B233] text-[#061A45] px-6 py-3 rounded-full font-bold hover:bg-[#FFCA57] transition-colors shadow-[0_10px_30px_-8px_rgba(245,178,51,0.6)]"
            >
              Demander un devis
            </Link>
            <Link
              to="/realisations"
              className="border-2 border-[#F5B233] text-[#0D3B8E] px-6 py-3 rounded-full font-semibold hover:bg-[#F5B233] transition-colors"
            >
              Voir nos réalisations
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default Services;