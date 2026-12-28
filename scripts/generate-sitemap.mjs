// scripts/generate-sitemap.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const SITE_URL = process.env.VITE_SITE_URL || 'https://ulysse-dezign.pages.dev';
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.VITE_SUPABASE_ANON_KEY;

// Slugify (dupliqué pour éviter les imports ESM complexes)
const slugify = (text) =>
  String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');

const STATIC_PAGES = [
  { url: '/',              priority: 1.0, changefreq: 'daily'   },
  { url: '/catalogue',     priority: 0.9, changefreq: 'daily'   },
  { url: '/services',      priority: 0.8, changefreq: 'monthly' },
  { url: '/realisations',  priority: 0.8, changefreq: 'weekly'  },
  { url: '/a-propos',      priority: 0.7, changefreq: 'monthly' },
  { url: '/contact',       priority: 0.6, changefreq: 'monthly' },
  { url: '/faq',           priority: 0.6, changefreq: 'monthly' },
  { url: '/devis',         priority: 0.9, changefreq: 'monthly' },
];

const CATEGORIES = [
  'papeterie', 'signaletique', 'impression', 'digital',
  'stickers', 'menu', 'packaging', 'autres',
];

const writeSitemap = (urls) => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}${u.changefreq ? `\n    <changefreq>${u.changefreq}</changefreq>` : ''}${u.priority ? `\n    <priority>${u.priority}</priority>` : ''}
  </url>`
  )
  .join('\n')}
</urlset>`;

  fs.writeFileSync(path.join(process.cwd(), 'public', 'sitemap.xml'), xml);
};

const main = async () => {
  const urls = [];

  // Pages statiques
  for (const p of STATIC_PAGES) {
    urls.push({ loc: `${SITE_URL}${p.url}`, ...p, url: undefined });
  }

  // Catégories
  for (const slug of CATEGORIES) {
    urls.push({
      loc: `${SITE_URL}/c/${slug}`,
      priority: 0.8,
      changefreq: 'weekly',
    });
  }

  // Produits
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.warn('⚠️  Env Supabase manquantes — sitemap limité aux pages statiques');
  } else {
    try {
      const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
      const { data: products, error } = await supabase
        .from('erp_produits')
        .select('id, nom, slug, updated_at')
        .order('nom');

      if (error) throw error;

      for (const p of products || []) {
        const identifier = p.slug || `${slugify(p.nom)}-${p.id}`;
        urls.push({
          loc: `${SITE_URL}/p/${identifier}`,
          lastmod: p.updated_at
            ? new Date(p.updated_at).toISOString().split('T')[0]
            : undefined,
          priority: 0.7,
          changefreq: 'monthly',
        });
      }
    } catch (err) {
      console.error('❌ Fetch produits échoué:', err.message);
    }
  }

  writeSitemap(urls);
  console.log(`✅ Sitemap généré : ${urls.length} URLs`);
};

main().catch((err) => {
  console.error('❌ Erreur sitemap:', err);
  // Fallback : sitemap vide pour ne pas casser le build
  writeSitemap([{ loc: SITE_URL, priority: 1.0 }]);
});