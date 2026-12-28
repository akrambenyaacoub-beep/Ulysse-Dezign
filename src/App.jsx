// src/App.jsx
import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { StatusBar } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import AuthProvider from './hooks/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';

// ============================================================
// PAGES PUBLIQUES — BOUTIQUE
// ============================================================
import Boutique from './pages/Boutique';
import ProductDetail from './pages/ProductDetail';
import Panier from './pages/Panier';
import Checkout from './pages/Checkout';
import Devis from './pages/Devis';

// ============================================================
// PAGES PUBLIQUES — CONTENU (Phase 3 ✅)
// ============================================================
import Realisations from './pages/Realisations';
import Services from './pages/Services';
import APropos from './pages/APropos';
import Contact from './pages/Contact';
import Faq from './pages/Faq';

// ============================================================
// AUTRES PAGES PUBLIQUES
// ============================================================
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';

// ============================================================
// PAGES CLIENT
// ============================================================
import ClientLogin from './pages/ClientLogin';
import ClientRegister from './pages/ClientRegister';
import ClientDashboard from './pages/ClientDashboard';

// ============================================================
// PAGES ERP (internes)
// ============================================================
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Commandes from './pages/Commandes';
import Depenses from './pages/Depenses';
import Equipage from './pages/Equipage';
import Tresors from './pages/Tresors';
import Equipe from './pages/Equipe';
import Ventes from './pages/Ventes';
import Catalogue from './pages/Catalogue';
import JournalCaisse from './pages/JournalCaisse';
import EquipageStats from './pages/EquipageStats';
import Planning from './pages/Planning';
import AdminProduits from './pages/Admin/AdminProduits';

// ============================================================
// HOOK NATIF
// ============================================================
import { useNativePlatform } from './hooks/useNativePlatform';

// ============================================================
// WRAPPERS UTILITAIRES
// ============================================================

// Redirige /c/:slug → /catalogue?cat=:slug
// (Phase 4 : deviendra une vraie page catégorie SEO)
const CategoryRedirect = () => {
  const { slug } = useParams();
  return <Navigate to={`/catalogue?cat=${slug}`} replace />;
};

// Wrapper ERP (ProtectedRoute + Layout, factorisé)
const Erp = ({ children }) => (
  <ProtectedRoute>
    <Layout>{children}</Layout>
  </ProtectedRoute>
);

function App() {
  const { isNative, platform } = useNativePlatform();

  useEffect(() => {
    const initNativeApp = async () => {
      if (isNative) {
        try {
          await SplashScreen.hide();
          await StatusBar.setStyle({ style: 'LIGHT' });
          await StatusBar.setBackgroundColor({ color: '#061A45' });
          document.addEventListener('gesturestart', (e) => e.preventDefault());
          document.body.classList.add('native-app');
          if (platform === 'ios') {
            document.body.style.overscrollBehavior = 'none';
          }
          console.log(`✅ App native initialisée sur ${platform}`);
        } catch (error) {
          console.error('Erreur initialisation native:', error);
        }
      }
    };
    initNativeApp();
  }, [isNative, platform]);

  return (
    <BrowserRouter>
      <AuthProvider>
        <ErrorBoundary>
          <Routes>

            {/* ============================================================
                PUBLIC — BOUTIQUE (home)
            ============================================================ */}
            <Route path="/" element={<Boutique />} />
            <Route path="/catalogue" element={<Boutique />} />
            <Route path="/c/:slug" element={<CategoryRedirect />} />

            {/* ============================================================
                PUBLIC — FICHE PRODUIT (Phase 2 ✅)
            ============================================================ */}
            <Route path="/p/:id" element={<ProductDetail />} />

            {/* ============================================================
                PUBLIC — PANIER & TUNNEL DE COMMANDE (Phase 2 ✅)
            ============================================================ */}
            <Route path="/panier" element={<Panier />} />
            <Route path="/commande" element={<Checkout />} />

            {/* ============================================================
                PUBLIC — DEVIS (Phase 2 ✅)
            ============================================================ */}
            <Route path="/devis" element={<Devis />} />

            {/* ============================================================
                PUBLIC — PAGES DE CONTENU (Phase 3 ✅)
            ============================================================ */}
            <Route path="/realisations" element={<Realisations />} />
            <Route path="/services" element={<Services />} />
            <Route path="/a-propos" element={<APropos />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/faq" element={<Faq />} />

            {/* ============================================================
                PUBLIC — ANCIENNE LANDING (conservée pour compat)
            ============================================================ */}
            <Route path="/accueil" element={<LandingPage />} />

            {/* ============================================================
                STAFF — CONNEXION ÉQUIPE
            ============================================================ */}
            <Route path="/login" element={<Login />} />

            {/* ============================================================
                CLIENT — COMPTE (/compte/*)
            ============================================================ */}
            <Route path="/compte" element={<Navigate to="/compte/commandes" replace />} />
            <Route path="/compte/connexion" element={<ClientLogin />} />
            <Route path="/compte/inscription" element={<ClientRegister />} />
            <Route path="/compte/commandes" element={<ClientDashboard />} />

            {/* ============================================================
                ERP — INTERNE (/erp/*)
            ============================================================ */}
            <Route path="/erp" element={<Navigate to="/erp/dashboard" replace />} />
            <Route path="/erp/dashboard" element={<Erp><Dashboard /></Erp>} />
            <Route path="/erp/clients" element={<Erp><Clients /></Erp>} />
            <Route path="/erp/commandes" element={<Erp><Commandes /></Erp>} />
            <Route path="/erp/catalogue" element={<Erp><Catalogue /></Erp>} />
            <Route path="/erp/equipage" element={<Erp><Equipage /></Erp>} />
            <Route path="/erp/tresors" element={<Erp><Tresors /></Erp>} />
            <Route path="/erp/depenses" element={<Erp><Depenses /></Erp>} />
            <Route path="/erp/ventes" element={<Erp><Ventes /></Erp>} />
            <Route path="/erp/equipe" element={<Erp><Equipe /></Erp>} />
            <Route path="/erp/journal-caisse" element={<Erp><JournalCaisse /></Erp>} />
            <Route path="/erp/equipage-stats" element={<Erp><EquipageStats /></Erp>} />
            <Route path="/erp/planning" element={<Erp><Planning /></Erp>} />
            <Route path="/erp/admin/produits" element={<Erp><AdminProduits /></Erp>} />

            {/* ============================================================
                REDIRECTIONS — anciens chemins (compatibilité)
            ============================================================ */}

            {/* Ancien /boutique */}
            <Route path="/boutique" element={<Navigate to="/" replace />} />

            {/* Anciens /client/* */}
            <Route path="/client/login" element={<Navigate to="/compte/connexion" replace />} />
            <Route path="/client/register" element={<Navigate to="/compte/inscription" replace />} />
            <Route path="/client/dashboard" element={<Navigate to="/compte/commandes" replace />} />

            {/* Anciens chemins ERP sans préfixe */}
            <Route path="/dashboard" element={<Navigate to="/erp/dashboard" replace />} />
            <Route path="/clients" element={<Navigate to="/erp/clients" replace />} />
            <Route path="/commandes" element={<Navigate to="/erp/commandes" replace />} />
            <Route path="/catalogue-erp" element={<Navigate to="/erp/catalogue" replace />} />
            <Route path="/equipage" element={<Navigate to="/erp/equipage" replace />} />
            <Route path="/tresors" element={<Navigate to="/erp/tresors" replace />} />
            <Route path="/depenses" element={<Navigate to="/erp/depenses" replace />} />
            <Route path="/ventes" element={<Navigate to="/erp/ventes" replace />} />
            <Route path="/equipe" element={<Navigate to="/erp/equipe" replace />} />
            <Route path="/journal-caisse" element={<Navigate to="/erp/journal-caisse" replace />} />
            <Route path="/equipage-stats" element={<Navigate to="/erp/equipage-stats" replace />} />
            <Route path="/planning" element={<Navigate to="/erp/planning" replace />} />
            <Route path="/admin/produits" element={<Navigate to="/erp/admin/produits" replace />} />

            {/* ============================================================
                404 → home (boutique)
            ============================================================ */}
            <Route path="*" element={<Navigate to="/" replace />} />

          </Routes>
        </ErrorBoundary>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;