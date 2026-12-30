// supabase/functions/import-journal-caisse/index.ts
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const VALID_CATEGORIES = new Set([
  'commande','impression','design','textile','signaletique','goodies',
  'achat_materiel','electricite','loyer','transport','fond_caisse','autre',
]);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Méthode non autorisée' }, 405);

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return json({ error: 'Non authentifié' }, 401);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const jwt = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userErr } = await supabase.auth.getUser(jwt);
    if (userErr || !user) return json({ error: 'Token invalide' }, 401);

    const { records } = await req.json();
    if (!Array.isArray(records)) return json({ error: 'records doit être un tableau' }, 400);
    if (records.length > 500) return json({ error: 'Maximum 500 lignes par appel' }, 400);

    const errors: string[] = [];
    const valid: Array<{...}> = [];

    records.forEach((r: any, i: number) => {
      // ... validation ...
    });

    if (valid.length === 0) {
      return json({ inserted: 0, skipped: 0, errors, totalReceived: records.length });
    }

    // Déduplication
    const dates = valid.map(r => r.date).sort();
    const { data: existing, error: exErr } = await supabase
      .from('erp_journal_caisse')
      .select('date,type,montant,designation')
      .gte('date', dates[0])
      .lte('date', dates[dates.length - 1]);
    if (exErr) throw exErr;

    const fp = (r: any) =>
      `${r.date}|${r.type}|${Number(r.montant).toFixed(3)}|${r.designation}`;
    const existingSet = new Set((existing || []).map(fp));

    const toInsert: typeof valid = [];
    let skipped = 0;
    for (const r of valid) {
      if (existingSet.has(fp(r))) { skipped++; continue; }
      toInsert.push(r);
      existingSet.add(fp(r));
    }

    // Insertion
    let inserted = 0;
    const BATCH = 500;
    for (let i = 0; i < toInsert.length; i += BATCH) {
      const { error } = await supabase
        .from('erp_journal_caisse')
        .insert(toInsert.slice(i, i + BATCH));
      if (error) throw error;
      inserted += Math.min(BATCH, toInsert.length - i);
    }

    return json({ inserted, skipped, errors, totalReceived: records.length });
  } catch (err: any) {
    console.error(err);
    return json({ error: err?.message || 'Erreur inconnue' }, 500);
  }
});