// src/pages/Devis.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabaseErp } from '../lib/supabaseErp';
import SEO from '../components/SEO';
import { SITE_URL } from '../utils/siteConfig';

const WHATSAPP_NUMBER = '21699477391';

const TYPES_PRODUIT = [
  'Cartes de visite',
  'Flyers / dépliants',
  'Stickers / autocollants',
  'Enseigne lumineuse',
  'Habillage véhicule',
  'Vitrophanie',
  'Roll-up / kakemono',
  'Bâche grand format',
  'Packaging / boîtes',
  'Goodies / objets publicitaires',
  'Autre (préciser ci-dessous)',
];

const DELAIS = [
  'Urgent (24-48h)',
  'Cette semaine',
  'Sous 2 semaines',
  'Pas de contrainte',
];

const isTableMissingError = (err) => {
  if (!err) return false;
  const code = err.code || '';
  const msg = (err.message || '').toLowerCase();
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('does not exist') ||
    msg.includes('not found') ||
    msg.includes('relation')
  );
};

const buildWhatsAppMessage = (reference, form, fileName) => {
  const lines = [
    `📋 *Demande de devis — Ulysse DeZign*`,
    `Réf : ${reference}`,
    ``,
    `👤 ${form.nom}`,
    `📞 ${form.telephone}`,
    `📧 ${form.email}`,
    ``,
    `🎯 *Projet*`,
  ];
  if (form.typeProduit) lines.push(`• Type : ${form.typeProduit}`);
  if (form.quantite) lines.push(`• Quantité : ${form.quantite}`);
  if (form.dimensions) lines.push(`• Dimensions : ${form.dimensions}`);
  if (form.delai) lines.push(`• Délai : ${form.delai}`);
  lines.push(``, `📝 ${form.description}`);
  if (fileName) {
    lines.push(``, `📎 Fichier joint : ${fileName} (à envoyer dans la conversation)`);
  }
  return lines.join('\n');
};

const Devis = () => {
  const [form, setForm] = useState({
    nom: '',
    email: '',
    telephone: '',
    typeProduit: '',
    quantite: '',
    dimensions: '',
    delai: '',
    description: '',
  });
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  // ============================================================
  // SEO — Phase 4
  // ============================================================
  const seoUrl = `${SITE_URL}/devis`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${seoUrl}#page`,
        name: 'Demander un devis — Ulysse DeZign',
        description:
          "Demandez un devis gratuit pour vos projets d'impression, signalétique ou design. Réponse sous 24h ouvrées.",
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
            name: 'Devis',
            item: seoUrl,
          },
        ],
      },
    ],
  };

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 20 * 1024 * 1024) {
      setError('Fichier trop volumineux (max 20 Mo).');
      return;
    }
    setError(null);
    setFile(f);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (
      !form.nom.trim() ||
      !form.email.trim() ||
      !form.telephone.trim() ||
      !form.description.trim()
    ) {
      setError('Merci de remplir tous les champs obligatoires.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Adresse email invalide.');
      return;
    }

    setSubmitting(true);
    const reference = 'DEV-' + Date.now().toString().slice(-10);

    try {
      let fichierUrl = null;
      if (file) {
        try {
          const ext = file.name.split('.').pop();
          const filename = `${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)}.${ext}`;
          const { error: upError } = await supabaseErp.storage
            .from('devis-fichiers')
            .upload(filename, file, { cacheControl: '3600', upsert: false });
          if (!upError) {
            const { data: urlData } = supabaseErp.storage
              .from('devis-fichiers')
              .getPublicUrl(filename);
            fichierUrl = urlData?.publicUrl || null;
          }
        } catch (e) {
          // Bucket absent → on continue sans fichier
        }
      }

      const payload = {
        reference,
        client_nom: form.nom.trim(),
        client_email: form.email.trim(),
        client_telephone: form.telephone.trim(),
        type_produit: form.typeProduit || null,
        quantite: form.quantite ? parseInt(form.quantite, 10) : null,
        dimensions: form.dimensions.trim() || null,
        delai_souhaite: form.delai || null,
        description: form.description.trim(),
        fichier_url: fichierUrl,
        statut: 'en_attente',
      };

      const { data, error: insertError } = await supabaseErp
        .from('boutique_devis')
        .insert(payload)
        .select()
        .single();

      // Fallback WhatsApp
      if (insertError && isTableMissingError(insertError)) {
        console.info('ℹ️ Table boutique_devis absente → fallback WhatsApp');
        const message = buildWhatsAppMessage(
          reference,
          form,
          file ? file.name : null
        );
        setSuccess({
          reference,
          mode: 'whatsapp',
          whatsappUrl: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
            message
          )}`,
        });
        return;
      }

      if (insertError) throw insertError;

      setSuccess({
        reference: data?.reference || reference,
        mode: 'supabase',
        whatsappUrl: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
          `Bonjour, je viens d'envoyer la demande de devis ${
            data?.reference || reference
          }`
        )}`,
      });
    } catch (err) {
      console.error('❌ Erreur devis:', err);
      setError(
        err.message || "Erreur lors de l'envoi. Contactez-nous via WhatsApp."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ===== SUCCÈS =====
  if (success) {
    const isWhatsApp = success.mode === 'whatsapp';
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#081b38] font-['Montserrat'] flex items-center justify-center px-4 py-16">
        <SEO
          title="Demande envoyée — Ulysse DeZign"
          description="Votre demande de devis a été envoyée."
          url={seoUrl}
          noindex={true}
        />
        <div className="max-w-lg w-full text-center">
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${
              isWhatsApp ? 'bg-[#25D366]' : 'bg-[#0D3B8E]'
            }`}
          >
            <span className="material-symbols-outlined text-white text-5xl">
              {isWhatsApp ? 'chat' : 'check'}
            </span>
          </div>
          <h1 className="font-['Playfair_Display'] text-3xl sm:text-4xl font-bold text-[#0D3B8E] mb-3">
            {isWhatsApp ? 'Dernière étape' : 'Demande envoyée !'}
          </h1>
          <p className="text-[#43474f] mb-2">
            Référence : <strong>{success.reference}</strong>
          </p>

          {isWhatsApp ? (
            <>
              <p className="text-sm text-[#43474f] mb-6 leading-relaxed">
                Pour finaliser votre demande, envoyez-la sur WhatsApp — votre récap
                est déjà pré-rempli.
                {file && (
                  <>
                    {' '}
                    <strong>Pensez à joindre votre fichier</strong> ({file.name})
                    dans la conversation.
                  </>
                )}
              </p>
              <div className="flex flex-col gap-3">
                <a
                  href={success.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#25D366] text-white px-6 py-4 rounded-full font-bold hover:bg-[#1FB856] transition-colors inline-flex items-center justify-center gap-2 shadow-[0_10px_30px_-8px_rgba(37,211,102,0.6)]"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  Envoyer sur WhatsApp
                </a>
                <Link
                  to="/"
                  className="w-full border-2 border-[#e5e7eb] text-[#43474f] px-6 py-3 rounded-full font-semibold hover:border-[#F5B233] transition-colors"
                >
                  Retour à la boutique
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="text-[#43474f] mb-6">
                Notre équipe vous répondra sous 24h ouvrées à l'adresse email
                indiquée.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  to="/"
                  className="bg-[#0D3B8E] text-white px-6 py-3 rounded-full font-semibold hover:bg-[#061A45] transition-colors"
                >
                  Retour à la boutique
                </Link>
                <a
                  href={success.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-2 border-[#F5B233] text-[#0D3B8E] px-6 py-3 rounded-full font-semibold hover:bg-[#F5B233] transition-colors"
                >
                  Confirmer par WhatsApp
                </a>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // ===== FORMULAIRE =====
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#081b38] font-['Montserrat'] pb-20">
      <SEO
        title="Demander un devis — Ulysse DeZign"
        description="Demandez un devis gratuit pour vos projets d'impression, signalétique ou design. Réponse sous 24h ouvrées."
        url={seoUrl}
        jsonLd={jsonLd}
      />

      <header className="sticky top-0 z-50 bg-white border-b border-[#e5e7eb] shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-12 flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <span className="font-['Playfair_Display'] text-xl font-bold text-[#0D3B8E]">
              Ulysse <span className="text-[#F5B233]">DeZign</span>
            </span>
          </Link>
          <Link
            to="/"
            className="text-sm font-semibold text-[#0D3B8E] hover:text-[#F5B233] transition-colors flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            Retour
          </Link>
        </div>
      </header>

      <section className="bg-gradient-to-br from-[#061A45] via-[#0D3B8E] to-[#1349A8] text-white py-12 md:py-16 px-4 sm:px-6 md:px-12">
        <div className="max-w-[1400px] mx-auto text-center">
          <span className="inline-flex items-center gap-2 border border-[#F5B233]/50 bg-[#061A45]/60 backdrop-blur-md px-4 py-1.5 rounded-full mb-4">
            <span className="w-2 h-2 rounded-full bg-[#F5B233] animate-pulse"></span>
            <span className="text-xs uppercase tracking-[0.2em] text-[#F5B233] font-bold">
              Sur-mesure & gros volumes
            </span>
          </span>
          <h1 className="font-['Playfair_Display'] text-3xl sm:text-4xl md:text-5xl font-bold mb-3">
            Demandez votre devis gratuit
          </h1>
          <p className="text-blue-100/80 max-w-2xl mx-auto">
            Projet d'envergure, finitions spéciales, quantités importantes ?
            Décrivez-nous votre besoin, notre équipe vous répond sous 24h ouvrées.
          </p>
        </div>
      </section>

      <div className="max-w-[900px] mx-auto px-4 sm:px-6 md:px-12 mt-10">
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-[#e5e7eb] p-6 sm:p-8 shadow-[0_10px_40px_-15px_rgba(13,59,142,0.15)]"
        >
          <h2 className="font-['Playfair_Display'] text-xl font-bold text-[#0D3B8E] mb-6">
            Vos coordonnées
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-xs uppercase tracking-wider font-bold text-[#43474f] mb-1.5">
                Nom complet *
              </label>
              <input
                type="text"
                value={form.nom}
                onChange={(e) => update('nom', e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-[#e5e7eb] text-sm focus:outline-none focus:border-[#F5B233] focus:ring-2 focus:ring-[#F5B233]/20"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider font-bold text-[#43474f] mb-1.5">
                Téléphone *
              </label>
              <input
                type="tel"
                value={form.telephone}
                onChange={(e) => update('telephone', e.target.value)}
                required
                placeholder="+216 xx xxx xxx"
                className="w-full px-4 py-3 rounded-xl border border-[#e5e7eb] text-sm focus:outline-none focus:border-[#F5B233] focus:ring-2 focus:ring-[#F5B233]/20"
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-xs uppercase tracking-wider font-bold text-[#43474f] mb-1.5">
              Email *
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl border border-[#e5e7eb] text-sm focus:outline-none focus:border-[#F5B233] focus:ring-2 focus:ring-[#F5B233]/20"
            />
          </div>

          <h2 className="font-['Playfair_Display'] text-xl font-bold text-[#0D3B8E] mb-6 mt-8">
            Votre projet
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-xs uppercase tracking-wider font-bold text-[#43474f] mb-1.5">
                Type de produit
              </label>
              <select
                value={form.typeProduit}
                onChange={(e) => update('typeProduit', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#e5e7eb] text-sm focus:outline-none focus:border-[#F5B233] bg-white cursor-pointer"
              >
                <option value="">Sélectionner…</option>
                {TYPES_PRODUIT.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider font-bold text-[#43474f] mb-1.5">
                Quantité estimée
              </label>
              <input
                type="number"
                min="1"
                value={form.quantite}
                onChange={(e) => update('quantite', e.target.value)}
                placeholder="ex: 500"
                className="w-full px-4 py-3 rounded-xl border border-[#e5e7eb] text-sm focus:outline-none focus:border-[#F5B233] focus:ring-2 focus:ring-[#F5B233]/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-xs uppercase tracking-wider font-bold text-[#43474f] mb-1.5">
                Dimensions / format
              </label>
              <input
                type="text"
                value={form.dimensions}
                onChange={(e) => update('dimensions', e.target.value)}
                placeholder="ex: 90 × 200 cm"
                className="w-full px-4 py-3 rounded-xl border border-[#e5e7eb] text-sm focus:outline-none focus:border-[#F5B233] focus:ring-2 focus:ring-[#F5B233]/20"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider font-bold text-[#43474f] mb-1.5">
                Délai souhaité
              </label>
              <select
                value={form.delai}
                onChange={(e) => update('delai', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#e5e7eb] text-sm focus:outline-none focus:border-[#F5B233] bg-white cursor-pointer"
              >
                <option value="">Sans préférence</option>
                {DELAIS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-xs uppercase tracking-wider font-bold text-[#43474f] mb-1.5">
              Description détaillée *
            </label>
            <textarea
              rows={5}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              required
              placeholder="Décrivez votre projet : usage, finitions souhaitées, contexte, contraintes…"
              className="w-full px-4 py-3 rounded-xl border border-[#e5e7eb] text-sm focus:outline-none focus:border-[#F5B233] focus:ring-2 focus:ring-[#F5B233]/20"
            />
          </div>

          <div className="mb-6">
            <label className="block text-xs uppercase tracking-wider font-bold text-[#43474f] mb-1.5">
              Fichier joint (optionnel)
            </label>
            <div className="border-2 border-dashed border-[#e5e7eb] rounded-xl p-6 text-center hover:border-[#F5B233] transition-colors">
              <input
                type="file"
                id="devis-file"
                onChange={handleFile}
                className="hidden"
                accept="image/*,.pdf,.ai,.psd,.eps,.svg"
              />
              <label htmlFor="devis-file" className="cursor-pointer block">
                <span className="material-symbols-outlined text-4xl text-[#0D3B8E]/50 mb-2 block">
                  upload_file
                </span>
                <p className="text-sm text-[#0D3B8E] font-semibold">
                  {file ? file.name : 'Cliquez pour joindre un fichier'}
                </p>
                <p className="text-xs text-[#43474f] mt-1">
                  JPG, PNG, PDF, AI, PSD, SVG — max 20 Mo
                </p>
              </label>
              {file && (
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="mt-3 text-xs text-red-600 hover:underline"
                >
                  Retirer le fichier
                </button>
              )}
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#F5B233] text-[#061A45] px-6 py-4 rounded-full font-bold hover:bg-[#FFCA57] transition-colors disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 shadow-[0_10px_30px_-8px_rgba(245,178,51,0.6)]"
          >
            {submitting ? (
              <>
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-[#061A45] border-t-transparent"></span>
                Envoi en cours…
              </>
            ) : (
              <>
                <span className="material-symbols-outlined">send</span>
                Envoyer ma demande de devis
              </>
            )}
          </button>

          <p className="text-xs text-center text-[#43474f] mt-4">
            Vous préférez discuter directement ?{' '}
            <a
              href="https://wa.me/21699477391"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0D3B8E] font-semibold hover:underline"
            >
              Contactez-nous sur WhatsApp
            </a>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Devis;