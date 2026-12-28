// src/utils/slugify.js

export const slugify = (text) =>
  String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');

/** URL d'un produit : slug DB si présent, sinon slugify(nom)-id */
export const getProductUrl = (product) => {
  if (!product) return '/catalogue';
  const identifier = product.slug || `${slugify(product.nom)}-${product.id}`;
  return `/p/${identifier}`;
};

/** URL d'une catégorie : /c/slug (ou /catalogue pour "all") */
export const getCategoryUrl = (catId) => {
  if (!catId || catId === 'all') return '/catalogue';
  return `/c/${catId}`;
};

/** Extrait un ID depuis : "12" | "slug-12" | "12-slug" → 12 (ou null) */
export const extractIdFromSlug = (slugOrId) => {
  if (!slugOrId) return null;
  const s = String(slugOrId);
  if (/^\d+$/.test(s)) return Number(s);
  const m = s.match(/-(\d+)$/);
  return m ? Number(m[1]) : null;
};