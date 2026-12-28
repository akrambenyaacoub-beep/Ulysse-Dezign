// src/pages/Devis.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabaseErp } from '../lib/supabaseErp';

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

    if (!form.nom.trim() || !form.email.trim() || !form.telephone.trim() || !form.description.trim()) {
      setError('Merci de remplir tous les champs obligatoires.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Adresse email invalide.');
      return;
    }

    setSubmitting(true);
    try {
      let fichierUrl = null;

      // Upload du fichier (optionnel)
      if (file) {
        const ext = file.name.split('.').pop();
        const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: upError } = await supabaseErp.storage
          .from('devis-fichiers')
          .upload(filename, file, { cacheControl: '3600', upsert: false });
        if (upError) {
          console.warn('⚠️ Upload fichier échoué:', upError.message);
          // On continue sans fichier
        } else {
          const { data: urlData } = supabaseErp.storage
            .from('devis-fichiers')
            .getPublicUrl(filename);
          fichierUrl = urlData?.publicUrl || null;
        }
      }

      const reference = 'DEV-' + Date.now().toString().slice(-10);
      const { data, error: insertError } = await supabaseErp
        .from('boutique_devis')
        .insert({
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
        })
        .select()
        .single();

      if (insertError) throw insertError;
      setSuccess({ reference: data?.reference || reference });
    } catch (err) {
      console.error('❌ Erreur devis:', err);
      setError(err.message || 'Erreur lors de l\'envoi. Contactez-nous via WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  // ===== Succès =====
  if (success) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#081b38] font-['Montserrat'] flex items-center justify-center px-4">
        <div className="max-w-lg text-center">
          <div className="w-20 h-20 rounded-full bg-[#0D3B8E] flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-white text-5xl">check</span>
          </div>
          <h1 className="font-['Playfair_Display'] text-3xl sm:text-4xl font-bold text-[#0D3B8E] mb-3">
            Demande envoyée !
          </h1>
          <p className="text-[#43474f] mb-2">
            Référence : <strong>{success.reference}</strong>
          </p>
          <p className="text-[#43474f] mb-6">
            Notre équipe vous répondra sous 24h ouvrées à l'adresse email indiquée.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/" className="bg-[#0D3B8E] text-white px-6 py-3 rounded-full font-semibold hover:bg-[#061A45] transition-colors">
              Retour à la boutique
            </Link>
            <a
              href={`https://wa.me/21699477391?text=Bonjour%2C%20je%20viens%20d%27envoyer%20la%20demande%20de%20devis%20${success.reference}`}
              target="_blank"
              rel="noopener noreferrer"
              className="border-2 border-[#F5B233] text-[#0D3B8E] px-6 py-3 rounded-full font-semibold hover:bg-[#F5B233] transition-colors"
            >
              Confirmer par WhatsApp
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#081b38] font-['Montserrat'] pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-[#e5e7eb] shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-12 flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <span className="font-['Playfair_Display'] text-xl font-bold text-[#0D3B8E]">
              Ulysse <span className="text-[#F5B233]">DeZign</span>
            </span>
          </Link>
          <Link to="/" className="text-sm font-semibold text-[#0D3B8E] hover:text-[#F5B233] transition-colors flex items-center gap-1">
            <span className="material-symbols-outlined text-base">arrow_back</span>
            Retour
          </Link>
        </div>
      </header>

      {/* Hero devis */}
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
            Projet d'envergure, finitions spéciales, quantités importantes ? Décrivez-nous votre besoin, notre équipe vous répond sous 24h ouvrées.
          </p>
        </div>
      </section>

      <div className="max-w-[900px] mx-auto px-4 sm:px-6 md:px-12 mt-10">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-[#e5e7eb] p-6 sm:p-8 shadow-[0_10px_40px_-15px_rgba(13,59,142,0.15)]">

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
                  <option key={t} value={t}>{t}</option>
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
                  <option key={d} value={d}>{d}</option>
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
                <span className="material-symbols-outlined text-4xl text-[#0D3B8E]/50 mb-2 block">upload_file</span>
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