// src/pages/Contact.jsx
import PublicHeader from '../components/layout/PublicHeader';
import PublicFooter from '../components/layout/PublicFooter';
import ContactSection from '../components/sections/ContactSection';
import SEO from '../components/SEO';
import { SITE_URL } from '../utils/siteConfig';

const Contact = () => {
  const seoUrl = `${SITE_URL}/contact`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ContactPage',
        '@id': `${seoUrl}#page`,
        name: 'Contact — Ulysse DeZign',
        description:
          "Contactez Ulysse DeZign à Djerba : téléphone +216 99 477 391, WhatsApp, formulaire. Réponse sous 24h ouvrées.",
        url: seoUrl,
        mainEntity: {
          '@type': 'LocalBusiness',
          '@id': `${SITE_URL}/#organization`,
          name: 'Ulysse DeZign',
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
            name: 'Contact',
            item: seoUrl,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#081b38] font-['Montserrat']">
      <SEO
        title="Contact — Ulysse DeZign"
        description="Contactez Ulysse DeZign à Djerba : téléphone +216 99 477 391, WhatsApp, formulaire. Réponse sous 24h ouvrées."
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
            Nous contacter
          </h1>
          <p className="text-blue-100/80 max-w-2xl mx-auto">
            Une question, un projet, une demande urgente ? Nous sommes disponibles
            par formulaire, téléphone et WhatsApp.
          </p>
        </div>
      </section>

      {/* Section contact existante */}
      <ContactSection />

      <PublicFooter />
    </div>
  );
};

export default Contact;