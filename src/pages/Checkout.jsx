// src/pages/Checkout.jsx
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabaseErp } from '../lib/supabaseErp';
import SEO from '../components/SEO';
import { SITE_URL } from '../utils/siteConfig';

const Checkout = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    nom: '',
    email: '',
    telephone: '',
    adresse: '',
    ville: '',
    codePostal: '',
    notes: '',
  });

  useEffect(() => {
    const saved = localStorage.getItem('cart');
    setCart(saved ? JSON.parse(saved) : []);
  }, []);

  const totalTTC = cart.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0);
  const totalHT = totalTTC; // TVA non applicable par défaut (à ajuster)

  const updateField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (cart.length === 0) {
      setError('Votre panier est vide.');
      return;
    }
    if (!form.nom.trim() || !form.email.trim() || !form.telephone.trim() || !form.adresse.trim() || !form.ville.trim()) {
      setError('Merci de remplir tous les champs obligatoires.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Adresse email invalide.');
      return;
    }

    setSubmitting(true);
    try {
      const reference = 'CMD-' + Date.now().toString().slice(-10);
      const { data, error: insertError } = await supabaseErp
        .from('boutique_commandes')
        .insert({
          reference,
          client_nom: form.nom.trim(),
          client_email: form.email.trim(),
          client_telephone: form.telephone.trim(),
          client_adresse: form.adresse.trim(),
          client_ville: form.ville.trim(),
          client_code_postal: form.codePostal.trim(),
          client_pays: 'Tunisie',
          items: cart,
          total_ht: Number(totalHT.toFixed(2)),
          total_ttc: Number(totalTTC.toFixed(2)),
          notes: form.notes.trim() || null,
          statut: 'en_attente',
        })
        .select()
        .single();

      if (insertError) throw insertError;

      // Vider le panier
      localStorage.removeItem('cart');
      window.dispatchEvent(new Event('cart:updated'));

      setSuccess({ reference: data?.reference || reference, total: totalTTC });
      setTimeout(() => navigate('/', { replace: true }), 8000);
    } catch (err) {
      console.error('❌ Erreur commande:', err);
      setError(err.message || 'Erreur lors de la commande. Réessayez ou contactez-nous via WhatsApp.');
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
            Merci pour votre commande !
          </h1>
          <p className="text-[#43474f] mb-2">
            Référence : <strong>{success.reference}</strong>
          </p>
          <p className="text-[#43474f] mb-6">
            Total : <strong>{Number(success.total).toFixed(2)} DT</strong>
          </p>
          <p className="text-sm text-[#43474f] mb-6">
            Un email de confirmation vous parviendra sous peu. Notre équipe vous contactera pour finaliser le paiement et la livraison.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/" className="bg-[#0D3B8E] text-white px-6 py-3 rounded-full font-semibold hover:bg-[#061A45] transition-colors">
              Retour à la boutique
            </Link>
            <a
              href={`https://wa.me/21699477391?text=Bonjour%2C%20je%20viens%20de%20passer%20la%20commande%20${success.reference}`}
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

  // ===== Panier vide =====
  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#081b38] font-['Montserrat'] flex items-center justify-center px-4">
        <div className="text-center">
          <span className="material-symbols-outlined text-7xl text-[#0D3B8E]/40 mb-4">shopping_cart</span>
          <h1 className="font-['Playfair_Display'] text-3xl font-bold text-[#0D3B8E] mb-3">
            Votre panier est vide
          </h1>
          <Link to="/catalogue" className="inline-block mt-4 bg-[#0D3B8E] text-white px-6 py-3 rounded-full font-semibold hover:bg-[#061A45] transition-colors">
            Voir le catalogue
          </Link>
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
          <Link to="/panier" className="text-sm font-semibold text-[#0D3B8E] hover:text-[#F5B233] transition-colors flex items-center gap-1">
            <span className="material-symbols-outlined text-base">arrow_back</span>
            Retour au panier
          </Link>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-12 pt-8">
        <div className="mb-8">
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#F5B233] font-bold">Étape finale</span>
          <h1 className="font-['Playfair_Display'] text-3xl sm:text-4xl font-bold text-[#0D3B8E] mt-1">
            Finaliser ma commande
          </h1>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Formulaire livraison */}
            <div className="lg:col-span-2 space-y-5 bg-white rounded-2xl border border-[#e5e7eb] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
              <h2 className="font-['Playfair_Display'] text-xl font-bold text-[#0D3B8E] mb-2">
                Informations de livraison
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#43474f] mb-1.5">
                    Nom complet *
                  </label>
                  <input
                    type="text"
                    value={form.nom}
                    onChange={(e) => updateField('nom', e.target.value)}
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
                    onChange={(e) => updateField('telephone', e.target.value)}
                    required
                    placeholder="+216 xx xxx xxx"
                    className="w-full px-4 py-3 rounded-xl border border-[#e5e7eb] text-sm focus:outline-none focus:border-[#F5B233] focus:ring-2 focus:ring-[#F5B233]/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-bold text-[#43474f] mb-1.5">
                  Email *
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-[#e5e7eb] text-sm focus:outline-none focus:border-[#F5B233] focus:ring-2 focus:ring-[#F5B233]/20"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-bold text-[#43474f] mb-1.5">
                  Adresse *
                </label>
                <input
                  type="text"
                  value={form.adresse}
                  onChange={(e) => updateField('adresse', e.target.value)}
                  required
                  placeholder="Rue, immeuble, appartement…"
                  className="w-full px-4 py-3 rounded-xl border border-[#e5e7eb] text-sm focus:outline-none focus:border-[#F5B233] focus:ring-2 focus:ring-[#F5B233]/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#43474f] mb-1.5">
                    Ville *
                  </label>
                  <input
                    type="text"
                    value={form.ville}
                    onChange={(e) => updateField('ville', e.target.value)}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-[#e5e7eb] text-sm focus:outline-none focus:border-[#F5B233] focus:ring-2 focus:ring-[#F5B233]/20"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-bold text-[#43474f] mb-1.5">
                    Code postal
                  </label>
                  <input
                    type="text"
                    value={form.codePostal}
                    onChange={(e) => updateField('codePostal', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[#e5e7eb] text-sm focus:outline-none focus:border-[#F5B233] focus:ring-2 focus:ring-[#F5B233]/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-bold text-[#43474f] mb-1.5">
                  Notes (optionnel)
                </label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => updateField('notes', e.target.value)}
                  placeholder="Instructions particulières, délai souhaité…"
                  className="w-full px-4 py-3 rounded-xl border border-[#e5e7eb] text-sm focus:outline-none focus:border-[#F5B233] focus:ring-2 focus:ring-[#F5B233]/20"
                />
              </div>
            </div>

            {/* Récap commande */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl border border-[#e5e7eb] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)] sticky top-24">
                <h2 className="font-['Playfair_Display'] text-xl font-bold text-[#0D3B8E] mb-4">
                  Récapitulatif
                </h2>

                <div className="space-y-3 max-h-80 overflow-y-auto mb-4 pb-4 border-b border-[#e5e7eb]">
                  {cart.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#F8FAFC] shrink-0">
                        <img
                          src={item.image || '/placeholder-product.jpg'}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.src = '/placeholder-product.jpg'; }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#0D3B8E] line-clamp-2">{item.name}</p>
                        <p className="text-xs text-[#43474f]">
                          {item.quantity} × {Number(item.price || 0).toFixed(2)} DT
                        </p>
                      </div>
                      <span className="text-sm font-bold text-[#0D3B8E] whitespace-nowrap">
                        {Number((item.price || 0) * (item.quantity || 1)).toFixed(2)} DT
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#43474f]">Sous-total</span>
                    <span className="font-semibold text-[#0D3B8E]">{Number(totalHT).toFixed(2)} DT</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[#43474f]">Livraison</span>
                    <span className="text-[#43474f] italic">À définir</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#e5e7eb] mb-5">
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm uppercase tracking-wider font-bold text-[#061A45]">Total</span>
                    <span className="font-['Playfair_Display'] text-3xl font-bold text-[#0D3B8E]">
                      {Number(totalTTC).toFixed(2)} DT
                    </span>
                  </div>
                </div>

                {error && (
                  <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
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
                      <span className="material-symbols-outlined">check_circle</span>
                      Confirmer la commande
                    </>
                  )}
                </button>

                <p className="text-[11px] text-center text-[#43474f] mt-3">
                  Paiement à confirmer avec notre équipe (virement, espèces, ou lien de paiement).
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;